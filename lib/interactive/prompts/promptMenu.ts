import { dataTypes as DTs } from '../constants.ts';
import { booleanPrompt } from './booleanPrompt.ts';
import type { PromptMenu } from '../types.ts';

export const promptMenu: PromptMenu = {
	[DTs.boolean]: booleanPrompt,
};
