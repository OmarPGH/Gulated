import { promptsByType } from './prompts/promptsByType.ts';
import type { Options, Args, Messages } from './types.ts';

export async function askMissingFlags(options: Options, flags: Args, messages: Messages, askMissing: boolean | string[]) {
	for (const [name, { dataType, defaultVal }] of Object.entries(options)) {
		if (Array.isArray(askMissing) && !askMissing.includes(name)) continue;
		const ask = promptsByType[dataType];
		if (ask && flags[name] === undefined) {
			const result = await ask(name, messages[name] ?? '', defaultVal);
			if (result !== undefined) {
				flags[name] = result;
			}
		}
	}
}
