import { describe, it } from 'bun:test';
import assert from 'node:assert/strict';
import { textUpToCursor } from './index.ts';
import { tabWidth } from '../constants/index.ts';
import { trickyStrings, failedOn } from '../../trickyStrings.ts';

const spaces = ' '.repeat(tabWidth);

describe('textUpToCursor', () => {
	it('Includes the letter the cursor is on', () => {
		assert.equal(textUpToCursor('abcde', 0), 'a');
		assert.equal(textUpToCursor('abcde', 2), 'abc');
		assert.equal(textUpToCursor('abcde', 4), 'abcde');
	});

	it('Returns the whole text when the cursor is after the end', () => {
		assert.equal(textUpToCursor('abc', 3), 'abc');
		assert.equal(textUpToCursor('abc', 99), 'abc');
		assert.equal(textUpToCursor('', 0), '');
	});

	it('Never cuts a character made of several code points', () => {
		assert.equal(textUpToCursor('👨‍👩‍👧ab', 0), '👨‍👩‍👧');
		assert.equal(textUpToCursor('a🇪🇬b', 1), 'a🇪🇬');
		assert.equal(textUpToCursor('مَر', 0), 'مَ');
	});

	it('Turns the tabs before the cursor into spaces', () => {
		assert.equal(textUpToCursor('\ta\tb', 3), `${spaces}a${spaces}b`);
	});

	it('Includes only the first space of a tab the cursor is on', () => {
		assert.equal(textUpToCursor('a\tb', 1), 'a ');
	});

	it('Grows by one whole character for every cursor step', () => {
		for (const text of trickyStrings) {
			const chars = Array.from(new Intl.Segmenter().segment(text), ({ segment }) => segment);

			chars.forEach((_, cursor) => {
				assert.equal(textUpToCursor(text, cursor), chars.slice(0, cursor + 1).join(''), failedOn(text));
			});
		}
	});
});
