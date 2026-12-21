import { readLine, writeLine } from '../utils/index.ts';
import { stringQuestion } from '../constants/index.ts';

export async function stringPrompt(name: string, message: string): Promise<string> {
	writeLine(message || stringQuestion(name));
	return readLine();
}
