import { readSingleKey } from '../utils/index.ts';
import { booleanKeys, booleanQuestion } from '../constants.ts';

export async function booleanPrompt(name: string): Promise<boolean> {
	booleanQuestion(name);

	while (true) {
		const key = await readSingleKey();
		if (typeof booleanKeys[key] === 'boolean') {
			return booleanKeys[key];
		}
	}
}
