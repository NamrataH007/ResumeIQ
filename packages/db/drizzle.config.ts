import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { defineConfig } from "drizzle-kit";

for (const envFile of [resolve(process.cwd(), "../../.env"), resolve(process.cwd(), "../../.env.local"), resolve(process.cwd(), ".env")]) {
	if (existsSync(envFile)) {
		try {
			process.loadEnvFile(envFile);
		} catch {}
	}
}

export default defineConfig({
	schema: "./src/schema/index.ts",
	out: "../../migrations",
	dialect: "postgresql",
	dbCredentials: {
		url: process.env.DATABASE_URL || "",
		ssl: { rejectUnauthorized: false },
	},
});
