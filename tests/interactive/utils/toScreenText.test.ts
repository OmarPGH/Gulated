import { describe, it } from 'bun:test';
import assert from 'node:assert/strict';
import { toScreenText } from './index.ts';
import { tabWidth } from '../constants/index.ts';

describe('toScreenText', () => {
	it('Replaces every tab character with spaces', () => {
		const input = 'a\tb\tc';
		const expectedOutput = `a${' '.repeat(tabWidth)}b${' '.repeat(tabWidth)}c`;

		const result = toScreenText(input);

		assert.equal(result, expectedOutput);
	});
});
