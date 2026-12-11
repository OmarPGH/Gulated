import { signals } from '../constants.ts';

export async function readSingleKey(): Promise<string> {
	process.stdin.setRawMode(true);
	process.stdin.resume();

	let onData: ((key: Buffer) => void) | undefined;

	try {
		return await new Promise<string>((resolve) => {
			onData = (key: Buffer) => {
				const inputKey = key.toString().toLowerCase();

				if (signals[inputKey] === "SIGINT") {
					process.exit(130);
				}

				resolve(inputKey);
			};

			process.stdin.on("data", onData);
		});
	} finally {
		if (onData) {
			process.stdin.off("data", onData);
		}
		process.stdin.setRawMode(false);
		process.stdin.pause();
	}
}
