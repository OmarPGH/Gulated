import { readChoice, redrawText, writeLine } from '../utils/index.ts';
import { booleanAnswers, booleanQuestion } from '../constants/index.ts';

export async function booleanPrompt(name: string, message: string, defaultVal: boolean) {
	writeLine(message || booleanQuestion(name));
	const defaultOutput = typeof defaultVal !== 'undefined' ? `Default: ${defaultVal ? 'Yes' : 'No'}` : '';
	redrawText(defaultOutput, defaultOutput, defaultOutput.length);
	const result = await readChoice((key) => booleanAnswers[key], defaultVal);
	redrawText(defaultOutput, `You selected: ${result.answer ? 'Yes' : 'No'}${result.isDefault ? ' (default)' : ''}`, defaultOutput.length);
	writeLine('');
	return result.answer;
}
