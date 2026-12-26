import type { DataType } from '../types.ts';

export type { DataType, Options, Messages, Args } from '../types.ts';

export type PromptsByType = Partial<Record<DataType, (name: string, message: string, defaultVal?: unknown) => Promise<unknown>>>;
