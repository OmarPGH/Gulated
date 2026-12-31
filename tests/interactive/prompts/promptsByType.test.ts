import { describe, it } from 'bun:test';
import assert from 'node:assert/strict';
import { promptsByType, booleanPrompt, stringPrompt, numberPrompt } from './index.ts';
import { dataTypes } from '../constants/index.ts';

describe('promptsByType', () => {
	it('Connects every data type to its own prompt and nothing else', () => {
		assert.deepEqual(promptsByType, {
			[dataTypes.boolean]: booleanPrompt,
			[dataTypes.string]: stringPrompt,
			[dataTypes.number]: numberPrompt,
		});
		assert.deepEqual(Object.keys(promptsByType).sort(), Object.values(dataTypes).sort());
	});
});
