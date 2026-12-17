import { readChoice, writeLine } from '../utils/index.ts';
import { booleanAnswers, booleanQuestion } from '../constants/index.ts';

export function booleanPrompt(name: string): Promise<boolean> {
	writeLine(booleanQuestion(name));

	return readChoice((key) => booleanAnswers[key]);
}
