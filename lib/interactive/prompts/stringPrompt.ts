import { readLine, writeLine } from '../utils/index.ts';
import { stringQuestion } from '../constants/index.ts';

export async function stringPrompt(name: string, message: string, defaultVal: string){
	writeLine(message || stringQuestion(name));
	return readLine(defaultVal);
}
