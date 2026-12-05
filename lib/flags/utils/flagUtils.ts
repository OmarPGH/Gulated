import { flagsTypes as FTs, dataTypes as DTs, flagSeparator, combinedShortFlagPattern } from '../constants.ts';
import { parseValue } from './parseValue.ts';
import type { Option, Options, Args } from '../types.ts';

export function typeofFlag(flag: string) {
	if (typeof flag !== 'string') return;
	if (flag.startsWith('--')) {
		return FTs.longFlag;
	} else if (flag.startsWith('-')) {
		return FTs.shortFlag;
	}
}

export function splitCombinedFlags(argv: string[]) {
	const separatedArgs: string[] = [];
	for (const argument of argv) {
		if (!combinedShortFlagPattern.test(argument)) {
			separatedArgs.push(argument);
			continue;
		}
		const letters = argument.slice(1);
		for (const letter of letters) separatedArgs.push(`-${letter}`);
	}
	return separatedArgs;
}

export function parseFlags(option: string) {
	const flags = option.split(flagSeparator).map((flag) => flag.trim());
	return {
		flags,
		longFlags: flags.filter((flag) => typeofFlag(flag) === FTs.longFlag),
		shortFlags: flags.filter((flag) => typeofFlag(flag) === FTs.shortFlag),
	};
}

export function canBeFlagValue(token: string | undefined, option: Option): token is string {
	return token !== undefined && (
		!typeofFlag(token) ||
		(option.dataType === DTs.number && parseValue(token, DTs.number).type === DTs.number)
	);
}

export function applyDefaults(args: Args, options: Options) {
	for (const key in options) {
		if (!Object.hasOwn(args, key) && options[key]!.defaultVal !== undefined) args[key] = options[key]!.defaultVal;
	}
}
