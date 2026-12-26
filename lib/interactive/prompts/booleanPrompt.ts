import { readChoice, redrawText, write, writeLine, getColumns } from '../utils/index.ts';
import { booleanAnswers, booleanQuestion } from '../constants/index.ts';

export async function booleanPrompt(name: string, message: string, defaultVal: boolean) {
	writeLine(message || booleanQuestion(name));
	const defaultOutput = typeof defaultVal !== 'undefined' ? `Default: ${defaultVal ? 'Yes' : 'No'}` : '';
	write(defaultOutput);
	const result = await readChoice((key) => booleanAnswers[key], defaultVal);
	redrawText(defaultOutput, `You selected: ${result.answer ? 'Yes' : 'No'}${result.isDefault ? ' (default)' : ''}`, getColumns());
	writeLine('');
	return result.answer;
}
