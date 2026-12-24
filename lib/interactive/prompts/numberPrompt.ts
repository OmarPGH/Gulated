import { readLine, writeLine, parseValue } from '../utils/index.ts';
import { dataTypes, numberQuestion } from '../constants/index.ts';

export async function numberPrompt(name: string, message: string, defaultVal: number) {
    writeLine(message || numberQuestion(name));
    const input = await readLine(defaultVal);
    const result = parseValue(input, dataTypes.number);

    if (!result.type) return;
    if (result.type !== dataTypes.number) throw new Error(`Invalid number value for ${name}`);

    return result.parsed;
}