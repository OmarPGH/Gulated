import { shortFlagPrefix, longFlagPrefix } from '../constants.ts';
import { toCamelCase } from '../../utils/index.ts';

export function getOptionName(longFlags: string[], shortFlags: string[]) {
	const flag = longFlags[0] ?? shortFlags[0];
	if (!flag) throw new Error("Must one or more long/short flag");
	const prefix = flag.startsWith(longFlagPrefix) ? longFlagPrefix : shortFlagPrefix;
	return toCamelCase(flag.slice(prefix.length));
}

export function findOption(flag: string, options: object) {
	return Object.keys(options).find((name) => {
		const { longFlags, shortFlags } = options[name];
		return longFlags.includes(flag) || shortFlags.includes(flag);
	});
}
