import { shortFlagPrefix, longFlagPrefix } from '../constants.ts';
import { toCamelCase } from '../../utils/index.ts';
import type { Options } from '../types.ts';

export function getOptionName(longFlags: string[], shortFlags: string[]) {
	const flag = longFlags[0] ?? shortFlags[0];
	if (!flag) throw new Error("Provide at least one long or short flag");
	const prefix = flag.startsWith(longFlagPrefix) ? longFlagPrefix : shortFlagPrefix;
	return toCamelCase(flag.slice(prefix.length));
}

export function findOption(flag: string, options: Options) {
	return Object.keys(options).find((name) => {
		const { longFlags, shortFlags } = options[name]!;
		return longFlags.includes(flag) || shortFlags.includes(flag);
	});
}
