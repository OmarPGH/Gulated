import { describe, it } from 'bun:test';
import assert from 'node:assert/strict';
import { toScreenText } from './index.ts';
import { tabWidth } from '../constants/index.ts';
import { trickyStrings, failedOn } from '../../trickyStrings.ts';

describe('toScreenText', () => {
	it('Replaces every tab character with spaces', () => {
		const input = 'a\tb\tc';
		const expectedOutput = `a${' '.repeat(tabWidth)}b${' '.repeat(tabWidth)}c`;

		const result = toScreenText(input);

		assert.equal(result, expectedOutput);
	});

	it('Leaves a text without tabs as it is', () => {
		for (const text of trickyStrings) {
			assert.equal(toScreenText(text), text, failedOn(text));
		}
		assert.equal(toScreenText(''), '');
	});

	it('Replaces tabs at the edges and in a row', () => {
		assert.equal(toScreenText('\t\ta\t'), `${' '.repeat(tabWidth * 2)}a${' '.repeat(tabWidth)}`);
	});
});
