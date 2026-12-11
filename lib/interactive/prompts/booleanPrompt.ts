import { readSingleKey, writeLine } from '../utils/index.ts';
import { booleanKeys, booleanQuestion } from '../constants.ts';

export async function booleanPrompt(name: string): Promise<boolean> {
	writeLine(booleanQuestion(name));

	while (true) {
		const key = await readSingleKey();
		if (typeof booleanKeys[key] === 'boolean') {
			return booleanKeys[key];
		}
	}
}
