import type { dataTypes } from './constants.ts';

export type DataType = keyof typeof dataTypes;

export type Option = {
	longFlags: string[],
	shortFlags: string[],
	dataType: DataType,
	defaultVal?: unknown,
};

export type Options = Record<string, Option>;
export type Messages = Record<string, string>;
export type Args = Record<string, unknown>;

export type Settings = {
	askMissing?: boolean | string[],
};
