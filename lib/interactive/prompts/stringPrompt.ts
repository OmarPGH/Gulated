import { readLine } from '../utils/index.ts';
import { stringQuestion } from '../constants.ts';

export async function stringPrompt(name: string): Promise<string> {
	stringQuestion(name);
	return readLine();
}
