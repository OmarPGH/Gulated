import { promptsMenu } from './prompts/promptMenu.ts';
import type { Options, Flags } from './types.ts';

export async function fillMissing(options: Options, flags: Flags) {
	for (const [name, { dataType }] of Object.entries(options)) {
		const ask = promptsMenu[dataType];
		if (ask && flags[name] === undefined) {
			flags[name] = await ask(name);
		}
	}
}
