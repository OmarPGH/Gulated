import { describe, it } from 'bun:test';
import assert from 'node:assert/strict';
import { rowsAbove } from './index.ts';

describe('rowsAbove', () => {
	it('Is 0 for an empty text', () => {
		assert.equal(rowsAbove('', 20), 0);
	});
	it('Is 0 for a short text', () => {
		assert.equal(rowsAbove('a'.repeat(5), 20), 0);
	});
	it('Is 0 when the text fills the row exactly', () => {
		assert.equal(rowsAbove('a'.repeat(20), 20), 0);
	});
	it('Is 1 when the text is one column over the row', () => {
		assert.equal(rowsAbove('a'.repeat(21), 20), 1);
	});
	it('Is 1 when the text fills two rows exactly', () => {
		assert.equal(rowsAbove('a'.repeat(40), 20), 1);
	});
	it('Is 2 when the text is one column over two rows', () => {
		assert.equal(rowsAbove('a'.repeat(41), 20), 2);
	});
	it('Changes when the terminal width changes', () => {
		assert.equal(rowsAbove('a'.repeat(41), 20), 2);
		assert.equal(rowsAbove('a'.repeat(41), 50), 0);
	});
	it('Moves a wide character to the next row when one column is left', () => {
		assert.equal(rowsAbove('a'.repeat(19) + '😀', 20), 1);
	});
	it('Counts the empty column left at the end of a row', () => {
		assert.equal(rowsAbove('😀'.repeat(8) + 'a' + '한'.repeat(3), 11), 2);
	});
	it('Does not count a diacritic as a column', () => {
		assert.equal(rowsAbove('بَ'.repeat(20), 20), 0);
	});
});
