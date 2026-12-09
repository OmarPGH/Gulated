import { dataTypes as DTs } from './constants.ts';
import type { Options, Flags } from './types.ts';

export async function prompt(options: Options, flags: Flags) {
	const optionsEntries = Object.entries(options);
	for (const [name, value] of optionsEntries) {
		if (value.dataType === DTs.boolean && flags[name] === undefined) {
			flags[name] = await booleanPrompt(name);
		}
	}
}

async function readSingleKey(): Promise<string> {
	process.stdin.setRawMode(true);
	process.stdin.resume();

	let onData: ((key: Buffer) => void) | undefined;

	try {
		return await new Promise<string>((resolve) => {
			onData = (key: Buffer) => {
				const inputKey = key.toString().toLowerCase();

				if (inputKey === "\u0003") {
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

async function booleanPrompt(name: string): Promise<boolean> {
	const mapKeyToValue: Record<string, boolean> = {
		y: true,
		t: true,
		n: false,
		f: false,
	};

	console.log(`Set true (y/t) or false (n/f) value to ${name}`);

	while (true) {
		const key = await readSingleKey();
		if (key in mapKeyToValue) {
			return !mapKeyToValue[key];
		}
	}
}
