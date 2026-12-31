import { describe, it } from 'bun:test';
import assert from 'node:assert/strict';
import { countRowsAbove, endPosition } from './index.ts';
import { trickyStrings, failedOn } from '../../trickyStrings.ts';

describe('countRowsAbove', () => {
	it('Is 0 for an empty text', () => {
		assert.equal(countRowsAbove('', 20), 0);
	});
	it('Is 0 for a short text', () => {
		assert.equal(countRowsAbove('a'.repeat(5), 20), 0);
	});
	it('Is 0 when the text fills the row exactly', () => {
		assert.equal(countRowsAbove('a'.repeat(20), 20), 0);
	});
	it('Is 1 when the text is one column over the row', () => {
		assert.equal(countRowsAbove('a'.repeat(21), 20), 1);
	});
	it('Is 1 when the text fills two rows exactly', () => {
		assert.equal(countRowsAbove('a'.repeat(40), 20), 1);
	});
	it('Is 2 when the text is one column over two rows', () => {
		assert.equal(countRowsAbove('a'.repeat(41), 20), 2);
	});
	it('Changes when the terminal width changes', () => {
		assert.equal(countRowsAbove('a'.repeat(41), 20), 2);
		assert.equal(countRowsAbove('a'.repeat(41), 50), 0);
	});
	it('Moves a wide character to the next row when one column is left', () => {
		assert.equal(countRowsAbove('a'.repeat(19) + '😀', 20), 1);
	});
	it('Counts the empty column left at the end of a row', () => {
		assert.equal(countRowsAbove('😀'.repeat(8) + 'a' + '한'.repeat(3), 11), 2);
	});
	it('Does not count a diacritic as a column', () => {
		assert.equal(countRowsAbove('بَ'.repeat(20), 20), 0);
	});
});

describe('endPosition', () => {
	it('Starts at the first row and column for an empty text', () => {
		assert.deepEqual(endPosition('', 10), { row: 0, col: 0 });
	});

	it('Stays on the same row until the row is over', () => {
		assert.deepEqual(endPosition('abc', 10), { row: 0, col: 3 });
		assert.deepEqual(endPosition('a'.repeat(10), 10), { row: 0, col: 10 });
	});

	it('Wraps to the next rows when the text is too long', () => {
		assert.deepEqual(endPosition('a'.repeat(11), 10), { row: 1, col: 1 });
		assert.deepEqual(endPosition('a'.repeat(25), 10), { row: 2, col: 5 });
	});

	it('Counts wide characters as two columns and diacritics as none', () => {
		assert.deepEqual(endPosition('a😀한', 10), { row: 0, col: 5 });
		assert.deepEqual(endPosition('مَرَ', 10), { row: 0, col: 2 });
	});

	it('Wraps wide characters that come in a row', () => {
		assert.deepEqual(endPosition('😀'.repeat(6), 10), { row: 1, col: 2 });
	});

	it('Moves a wide character down when only one column is left', () => {
		assert.deepEqual(endPosition('a'.repeat(9) + '😀', 10), { row: 1, col: 2 });
	});

	it('Never passes the width for any text', () => {
		for (const text of trickyStrings) {
			const { row, col } = endPosition(text, 10);

			assert.ok(col <= 10, failedOn(text));
			assert.equal(countRowsAbove(text, 10), row, failedOn(text));
		}
	});
});
