import type { DataType } from '../types.ts';

export type { DataType, Options } from '../types.ts';

export type Flags = Record<string, unknown>;

export type PromptsMenu = Partial<Record<DataType, (name: string) => Promise<unknown>>>;
