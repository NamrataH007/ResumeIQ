import type { UIMessageChunk } from "ai";
import { JsonToSseTransformStream } from "ai";

type AgentStreamContext = {
	createNewResumableStream: (
		streamId: string,
		makeStream: () => ReadableStream<string>,
	) => Promise<ReadableStream<string> | null | undefined>;
	resumeExistingStream: (streamId: string) => Promise<ReadableStream<string> | null | undefined>;
};

type AgentStreamLifecycleOptions = {
	getContext: () => AgentStreamContext;
};

export function emptyAgentStream() {
	return new ReadableStream<string>({
		start(controller) {
			controller.close();
		},
	});
}

type InMemoryStreamData = {
	chunks: string[];
	listeners: Set<(chunk: string | null) => void>;
	done: boolean;
	error?: unknown;
};

const inMemoryStreams = new Map<string, InMemoryStreamData>();

function createInMemoryReadableStream(streamData: InMemoryStreamData): ReadableStream<string> {
	let index = 0;
	let listener: ((chunk: string | null) => void) | null = null;

	return new ReadableStream<string>({
		start(controller) {
			while (index < streamData.chunks.length) {
				const chunk = streamData.chunks[index++];
				if (chunk !== undefined) controller.enqueue(chunk);
			}

			if (streamData.done) {
				if (streamData.error) {
					controller.error(streamData.error);
				} else {
					controller.close();
				}
				return;
			}

			listener = (chunk) => {
				if (chunk === null) {
					if (streamData.error) {
						controller.error(streamData.error);
					} else {
						controller.close();
					}
				} else {
					controller.enqueue(chunk);
					index++;
				}
			};

			streamData.listeners.add(listener);
		},
		cancel() {
			if (listener) {
				streamData.listeners.delete(listener);
			}
		},
	});
}

function getAgentStreamContext(): AgentStreamContext {
	return {
		async createNewResumableStream(streamId, makeStream) {
			const streamData: InMemoryStreamData = {
				chunks: [],
				listeners: new Set(),
				done: false,
			};
			inMemoryStreams.set(streamId, streamData);

			const sourceStream = makeStream();
			const reader = sourceStream.getReader();

			(async () => {
				try {
					while (true) {
						const { done, value } = await reader.read();
						if (done) break;
						if (value) {
							streamData.chunks.push(value);
							for (const l of streamData.listeners) {
								try {
									l(value);
								} catch {}
							}
						}
					}
				} catch (err) {
					streamData.error = err;
				} finally {
					streamData.done = true;
					for (const l of streamData.listeners) {
						try {
							l(null);
						} catch {}
					}
					streamData.listeners.clear();
				}
			})();

			return createInMemoryReadableStream(streamData);
		},
		async resumeExistingStream(streamId) {
			const streamData = inMemoryStreams.get(streamId);
			if (!streamData) return null;
			return createInMemoryReadableStream(streamData);
		},
	};
}

export function createAgentStreamLifecycle(options: AgentStreamLifecycleOptions) {
	return {
		async create(streamId: string, makeStream: () => ReadableStream<UIMessageChunk>) {
			const stream = await options
				.getContext()
				.createNewResumableStream(streamId, () => makeStream().pipeThrough(new JsonToSseTransformStream()));

			return stream ?? emptyAgentStream();
		},

		async resume(streamId: string | null | undefined) {
			if (!streamId) return emptyAgentStream();

			const stream = await options.getContext().resumeExistingStream(streamId);
			return stream ?? emptyAgentStream();
		},
	};
}

export const agentStreamLifecycle = createAgentStreamLifecycle({ getContext: getAgentStreamContext });
