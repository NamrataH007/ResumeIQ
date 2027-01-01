import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";
import { env } from "@reactive-resume/env/server";

const CIPHER = "aes-256-gcm";
const CREDENTIAL_VERSION = "v1";
const IV_BYTES = 12;
const SALT_BYTES = 16;

type StoredCredentialFields = {
	encryptedApiKey: string;
	apiKeySalt: string;
	apiKeyHash: string;
	apiKeyPreview: string;
};

type RedactedCredentialFields = {
	apiKeyFingerprint: string;
	apiKeyPreview: string;
};

function getEncryptionSecret() {
	return env.ENCRYPTION_SECRET?.trim() ?? "";
}

function getEncryptionKey() {
	const secret = getEncryptionSecret();
	if (!secret) throw new Error("AI_CREDENTIAL_ENCRYPTION_UNAVAILABLE");

	return createHash("sha256").update(secret).digest();
}

function encode(value: Buffer) {
	return value.toString("base64url");
}

function decode(value: string) {
	return Buffer.from(value, "base64url");
}

function makePreview(apiKey: string) {
	const trimmed = apiKey.trim();
	if (trimmed.length <= 8) return "••••";

	return `${trimmed.slice(0, 4)}...${trimmed.slice(-4)}`;
}

export function fingerprintCredential(apiKey: string, salt: string) {
	return createHash("sha256").update(salt).update(":").update(apiKey).digest("hex");
}

export function encryptCredential(apiKey: string): StoredCredentialFields {
	const iv = randomBytes(IV_BYTES);
	const salt = encode(randomBytes(SALT_BYTES));
	const cipher = createCipheriv(CIPHER, getEncryptionKey(), iv);

	const ciphertext = Buffer.concat([cipher.update(apiKey, "utf8"), cipher.final()]);
	const authTag = cipher.getAuthTag();
	const payload = [CREDENTIAL_VERSION, encode(iv), encode(authTag), encode(ciphertext)].join(".");

	return {
		encryptedApiKey: payload,
		apiKeySalt: salt,
		apiKeyHash: fingerprintCredential(apiKey, salt),
		apiKeyPreview: makePreview(apiKey),
	};
}

export function decryptCredential(payload: string) {
	const [version, encodedIv, encodedAuthTag, encodedCiphertext] = payload.split(".");
	if (version !== CREDENTIAL_VERSION || !encodedIv || !encodedAuthTag || !encodedCiphertext) {
		throw new Error("INVALID_ENCRYPTED_CREDENTIAL");
	}

	const iv = decode(encodedIv);
	const authTag = decode(encodedAuthTag);
	const ciphertext = decode(encodedCiphertext);

	const candidateSecrets = [
		getEncryptionSecret(),
		"change-me-to-a-secure-agent-secret-in-production",
		"00e37fa22cc71b4cc1e0a9f5e444e2f90f04ab3792386af5d463f95dbc030648",
	].filter(Boolean);

	for (const secret of candidateSecrets) {
		try {
			const key = createHash("sha256").update(secret).digest();
			const decipher = createDecipheriv(CIPHER, key, iv);
			decipher.setAuthTag(authTag);
			return Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString("utf8");
		} catch {
			// Continue to next candidate key
		}
	}

	throw new Error("INVALID_ENCRYPTED_CREDENTIAL");
}

export function redactEncryptedCredential(fields: StoredCredentialFields): RedactedCredentialFields {
	return {
		apiKeyFingerprint: fields.apiKeyHash,
		apiKeyPreview: fields.apiKeyPreview,
	};
}

function isCredentialEncryptionConfigured() {
	return !!getEncryptionSecret();
}

export function isAgentEnvironmentConfigured() {
	return isCredentialEncryptionConfigured();
}

export function assertCredentialEncryptionConfigured() {
	if (!isCredentialEncryptionConfigured()) throw new Error("AI_CREDENTIAL_ENCRYPTION_UNAVAILABLE");
}

export function assertAgentEnvironment() {
	if (!isAgentEnvironmentConfigured()) throw new Error("AGENT_ENVIRONMENT_UNAVAILABLE");
}
