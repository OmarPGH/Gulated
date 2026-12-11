import { readLine, writeLine } from '../utils/index.ts';
import { stringQuestion } from '../constants.ts';

export async function stringPrompt(name: string): Promise<string> {
	writeLine(stringQuestion(name));
	return readLine();
}
