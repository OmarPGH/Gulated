import { dataTypes } from '../constants/index.ts';
import { booleanPrompt } from './booleanPrompt.ts';
import { stringPrompt } from './stringPrompt.ts';
import { numberPrompt } from './numberPrompt.ts';
import type { PromptsByType } from '../types.ts';

export const promptsByType: PromptsByType = {
	[dataTypes.boolean]: booleanPrompt,
	[dataTypes.string]: stringPrompt,
	[dataTypes.number]: numberPrompt,
};
