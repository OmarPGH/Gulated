export type { DataType, Options, Option } from '../types.ts';

export type Args = Record<string, unknown>;

export type ParsedFlags = {
	flags: string[],
	longFlags: string[],
	shortFlags: string[],
};
