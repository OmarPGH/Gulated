type ChunkHandler<T> = (chunk: string, finish: (value: T) => void) => void;

export async function listenToStdin<T>(handleChunk: ChunkHandler<T>): Promise<T> {
	process.stdin.setRawMode(true);
	process.stdin.resume();

	let onData: ((data: Buffer) => void) | undefined;

	try {
		return await new Promise<T>((resolve) => {
			onData = (data: Buffer) => handleChunk(data.toString(), resolve);

			process.stdin.on('data', onData);
		});
	} finally {
		if (onData) {
			process.stdin.off('data', onData);
		}
		process.stdin.setRawMode(false);
		process.stdin.pause();
	}
}
