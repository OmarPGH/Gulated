import { describe, it } from 'bun:test';
import assert from 'node:assert/strict';
import { removeLastChar } from './index.ts';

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
});
