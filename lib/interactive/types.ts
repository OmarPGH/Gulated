import type { DataType } from '../types.ts';

export type { DataType, Options } from '../types.ts';

export type Flags = Record<string, unknown>;

export type PromptsByType = Partial<Record<DataType, (name: string) => Promise<unknown>>>;
