import { readChoice, writeLine } from '../utils/index.ts';
import { booleanAnswers, booleanQuestion } from '../constants/index.ts';

export function booleanPrompt(name: string, message: string): Promise<boolean> {
	writeLine(message || booleanQuestion(name));

	return readChoice((key) => booleanAnswers[key]);
}
