import { dataTypes as DTs } from './constants.ts';
import { booleanPrompt } from './booleanPrompt.ts';
import type { Options, Flags } from './types.ts';

export async function prompt(options: Options, flags: Flags) {
	const optionsEntries = Object.entries(options);
	for (const [name, value] of optionsEntries) {
		if (value.dataType === DTs.boolean && flags[name] === undefined) {
			flags[name] = await booleanPrompt(name);
		}
	}
}
