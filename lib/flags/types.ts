import type { dataTypes } from '../constants.ts';

export type DataType = keyof typeof dataTypes;

export type Option = {
	longFlags: string[],
	shortFlags: string[],
	dataType: DataType,
	defaultVal?: unknown,
};

export type Options = Record<string, Option>;

export type Args = Record<string, unknown>;

export type ParsedFlags = {
	flags: string[],
	longFlags: string[],
	shortFlags: string[],
};
