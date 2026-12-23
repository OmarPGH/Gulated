import { readLine, writeLine, parseValue } from '../utils/index.ts';
import { dataTypes, numberQuestion } from '../constants/index.ts';

export async function numberPrompt(name: string, message: string): Promise<number> {
    writeLine(message || numberQuestion(name));
    const input = await readLine();
    const result = parseValue(input, dataTypes.number);

    if (result.type !== dataTypes.number) {
        throw new Error(`Invalid number value for ${name}`);
    }

    return result.parsed as number;
}