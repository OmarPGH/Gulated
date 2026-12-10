import { readSingleKey } from './utils/index.ts';

export async function booleanPrompt(name: string): Promise<boolean> {
	const mapKeyToValue: Record<string, boolean> = {
		y: true,
		t: true,
		n: false,
		f: false,
	};

	console.log(`Set true (y/t) or false (n/f) value to ${name}`);

	while (true) {
		const key = await readSingleKey();
		if (typeof mapKeyToValue[key] === 'boolean') {
			return mapKeyToValue[key];
		}
	}
}
