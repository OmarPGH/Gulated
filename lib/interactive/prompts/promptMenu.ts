import { dataTypes as DTs } from '../constants/index.ts';
import { booleanPrompt } from './booleanPrompt.ts';
import { stringPrompt } from './stringPrompt.ts';
import type { PromptsMenu } from '../types.ts';

export const promptsMenu: PromptsMenu = {
	[DTs.boolean]: booleanPrompt,
	[DTs.string]: stringPrompt,
};
