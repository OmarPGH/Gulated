import { describe, it } from 'bun:test';
import assert from 'node:assert/strict';
import { applyKeys } from './index.ts';
import { inputStatus } from '../constants/index.ts';

describe('applyKeys', () => {
	it('Adds a typed letter to the end of the text', () => {
		const result = applyKeys('a', 'b');

		assert.deepEqual(result, { text: 'ab' });
	});

	it('Adds every letter of a pasted chunk', () => {
		const result = applyKeys('', 'abc');

		assert.deepEqual(result, { text: 'abc' });
	});

	it('Keeps an emoji intact inside a pasted chunk', () => {
		const result = applyKeys('', 'a😀b');

		assert.deepEqual(result, { text: 'a😀b' });
	});

	it('Removes the last letter on Backspace', () => {
		const result = applyKeys('abc', '\x7f');

		assert.deepEqual(result, { text: 'ab' });
	});

	it('Applies a Backspace in the middle of a chunk in order', () => {
		const result = applyKeys('', 'ab\x7fc');

		assert.deepEqual(result, { text: 'ac' });
	});

	it('Removes two letters on two Backspaces in one chunk', () => {
		const result = applyKeys('abc', '\x7f\x7f');

		assert.deepEqual(result, { text: 'a' });
	});

	it('Finishes on a carriage return', () => {
		const result = applyKeys('ab', '\r');

		assert.deepEqual(result, { text: 'ab', status: inputStatus.done });
	});

	it('Finishes on a line feed', () => {
		const result = applyKeys('ab', '\n');

		assert.deepEqual(result, { text: 'ab', status: inputStatus.done });
	});

	it('Drops the text that comes after Enter', () => {
		const result = applyKeys('', 'ab\rcd');

		assert.deepEqual(result, { text: 'ab', status: inputStatus.done });
	});

	it('Cancels on Ctrl+C and drops the text that comes after it', () => {
		const result = applyKeys('', 'ab\x03cd');

		assert.deepEqual(result, { text: 'ab', status: inputStatus.cancelled });
	});

	it('Clears the whole line on Ctrl+U', () => {
		const result = applyKeys('abc', '\x15');

		assert.deepEqual(result, { text: '' });
	});

	it('Clears the last character on Ctrl+H', () => {
		const result = applyKeys('abc', '\b');

		assert.deepEqual(result, { text: 'ab' });
	});
});
