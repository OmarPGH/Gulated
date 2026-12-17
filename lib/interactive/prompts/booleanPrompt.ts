import { readSingleKey, writeLine } from '../utils/index.ts';
import { booleanKeys, booleanQuestion } from '../constants/index.ts';

export function booleanPrompt(name: string): Promise<boolean> {
	writeLine(booleanQuestion(name));

	return readSingleKey((key) => booleanKeys[key]);
}
