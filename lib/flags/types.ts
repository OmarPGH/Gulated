export type Option = {
	longFlags: string[],
	shortFlags: string[],
	dataType: string,
	defaultVal?: unknown,
};

export type Options = Record<string, Option>;

export type Args = Record<string, unknown>;

export type ParsedFlags = {
	flags: string[],
	longFlags: string[],
	shortFlags: string[],
};
