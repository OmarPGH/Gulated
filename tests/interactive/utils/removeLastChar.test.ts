import { describe, it } from 'bun:test';
import assert from 'node:assert/strict';
import { removeLastChar } from './index.ts';
import { trickyStrings, failedOn } from '../../trickyStrings.ts';

describe('removeLastChar', () => {
	it('Removes the last latin letter', () => {
		assert.equal(removeLastChar('abc'), 'ab');
	});
	it('Removes a whole emoji', () => {
		assert.equal(removeLastChar('a😀'), 'a');
	});
	it('Removes a whole flag emoji', () => {
		assert.equal(removeLastChar('a🇪🇬'), 'a');
	});
	it('Removes a whole family emoji', () => {
		assert.equal(removeLastChar('a👨‍👩‍👧'), 'a');
	});
	it('Removes an arabic letter with its diacritic', () => {
		assert.equal(removeLastChar('أبَ'), 'أ');
	});
	it('Keeps an empty text empty', () => {
		assert.equal(removeLastChar(''), '');
	});
	it('Removes one whole character at a time from any text', () => {
		for (const text of trickyStrings) {
			const chars = Array.from(new Intl.Segmenter().segment(text), ({ segment }) => segment);
			let remaining = text;

			while (chars.length > 0) {
				chars.pop();
				remaining = removeLastChar(remaining);

				assert.equal(remaining, chars.join(''), failedOn(text));
			}
		}
	});
});
