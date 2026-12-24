import type { DataType } from '../types.ts';

export type { DataType, Options, Messages } from '../types.ts';

export type Flags = Record<string, unknown>;
export type PromptsByType = Partial<Record<DataType, (name: string, message: string, defaultVal?: unknown) => Promise<unknown>>>;
