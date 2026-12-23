import type { Options, Args } from '../types.ts';

export function applyDefaults(args: Args, options: Options) {
	for (const key in options) {
		if (!Object.hasOwn(args, key) && options[key]!.defaultVal !== undefined) args[key] = options[key]!.defaultVal;
	}
}