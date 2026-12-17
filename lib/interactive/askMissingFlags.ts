import { promptsByType } from './prompts/promptsByType.ts';
import type { Options, Flags } from './types.ts';

export async function askMissingFlags(options: Options, flags: Flags) {
	for (const [name, { dataType }] of Object.entries(options)) {
		const ask = promptsByType[dataType];
		if (ask && flags[name] === undefined) {
			flags[name] = await ask(name);
		}
	}
}
