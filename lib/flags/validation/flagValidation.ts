import { findOption, typeofFlag } from '../utils/index.ts';
import { flagsTypes as FTs } from '../constants.ts';
import type { Options } from '../types.ts';

export function validateFlag(token: string, options: Options) {
	const name = findOption(token, options);
	if (name) return name;
	const type = typeofFlag(token);
	if (type === FTs.longFlag) throw new Error(`Invalid long flag: '${token}'`);
	if (type === FTs.shortFlag) throw new Error(`Invalid short flag: '${token}'`);
	throw new Error(`Unknown option: '${token}'`);
}
