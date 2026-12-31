import { describe, it } from 'bun:test';
import assert from 'node:assert/strict';
import { splitKeys } from './index.ts';
import { trickyStrings, failedOn } from '../../trickyStrings.ts';

const up = '\x1b[A';
const down = '\x1b[B';
const right = '\x1b[C';
const left = '\x1b[D';

describe('splitKeys', () => {
	describe('Text', () => {
		it('Splits letters of any language one by one', () => {
			for (const text of trickyStrings) {
				assert.deepEqual(splitKeys(text), Array.from(text), failedOn(text));
			}
		});

		it('Keeps spaces, tabs and emojis as their own keys', () => {
			assert.deepEqual(splitKeys('a b\t😀'), ['a', ' ', 'b', '\t', '😀']);
		});

		it('Splits a character made of several code points into its parts', () => {
			assert.deepEqual(splitKeys('🇪🇬'), ['🇪', '🇬']);
			assert.deepEqual(splitKeys('مَ'), ['م', 'َ']);
		});

		it('Returns no keys for an empty chunk', () => {
			assert.deepEqual(splitKeys(''), []);
		});
	});

	describe('Control keys', () => {
		it('Keeps every control key as its own key', () => {
			assert.deepEqual(splitKeys('\r\n\x7f\x03\x1b'), ['\r', '\n', '\x7f', '\x03', '\x1b']);
		});
	});

	describe('Arrows', () => {
		it('Keeps every arrow as one key, even when they come in a row', () => {
			assert.deepEqual(splitKeys(up + down + right + left + left), [up, down, right, left, left]);
		});

		it('Finds an arrow next to letters and emojis', () => {
			assert.deepEqual(splitKeys('a' + left + 'b'), ['a', left, 'b']);
			assert.deepEqual(splitKeys('😀' + right), ['😀', right]);
		});

		it('Does not treat anything that only looks like an arrow as one', () => {
			assert.deepEqual(splitKeys('\x1b['), ['\x1b', '[']);
			assert.deepEqual(splitKeys('\x1b[Z'), ['\x1b', '[', 'Z']);
			assert.deepEqual(splitKeys('[A'), ['[', 'A']);
		});
	});
});
