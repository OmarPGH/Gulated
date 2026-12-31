import { describe, it } from 'bun:test';
import assert from 'node:assert/strict';
import { applyKeys } from './index.ts';
import { inputStatus } from '../constants/index.ts';
import { trickyStrings, failedOn } from '../../trickyStrings.ts';

describe('applyKeys', () => {
	it('Adds a typed letter to the end of the text', () => {
		const result = applyKeys('a', 'b');

		assert.deepEqual(result, { text: 'ab', cursor: 2 });
	});

	it('Adds every letter of a pasted chunk', () => {
		const result = applyKeys('', 'abc');

		assert.deepEqual(result, { text: 'abc', cursor: 3 });
	});

	it('Keeps an emoji intact inside a pasted chunk', () => {
		const result = applyKeys('', 'a😀b');

		assert.deepEqual(result, { text: 'a😀b', cursor: 3 });
	});

	it('Removes the last letter on Backspace', () => {
		const result = applyKeys('abc', '\x7f');

		assert.deepEqual(result, { text: 'ab', cursor: 2 });
	});

	it('Applies a Backspace in the middle of a chunk in order', () => {
		const result = applyKeys('', 'ab\x7fc');

		assert.deepEqual(result, { text: 'ac', cursor: 2 });
	});

	it('Removes two letters on two Backspaces in one chunk', () => {
		const result = applyKeys('abc', '\x7f\x7f');

		assert.deepEqual(result, { text: 'a', cursor: 1 });
	});

	it('Finishes on a carriage return', () => {
		const result = applyKeys('ab', '\r');

		assert.deepEqual(result, { text: 'ab', cursor: 2, status: inputStatus.done });
	});

	it('Finishes on a line feed', () => {
		const result = applyKeys('ab', '\n');

		assert.deepEqual(result, { text: 'ab', cursor: 2, status: inputStatus.done });
	});

	it('Drops the text that comes after Enter', () => {
		const result = applyKeys('', 'ab\rcd');

		assert.deepEqual(result, { text: 'ab', cursor: 2, status: inputStatus.done });
	});

	it('Cancels on Ctrl+C and drops the text that comes after it', () => {
		const result = applyKeys('', 'ab\x03cd');

		assert.deepEqual(result, { text: 'ab', cursor: 2, status: inputStatus.cancelled });
	});

	it('Clears the whole line on Ctrl+U', () => {
		const result = applyKeys('abc', '\x15');

		assert.deepEqual(result, { text: '', cursor: 0 });
	});

	it('Clears the last character on Ctrl+H', () => {
		const result = applyKeys('abc', '\b');

		assert.deepEqual(result, { text: 'ab', cursor: 2 });
	});

	it('Moves the cursor left', () => {
		const result = applyKeys('abc', '\x1b[D');

		assert.deepEqual(result, { text: 'abc', cursor: 2 });
	});

	it('Types at the cursor after moving left', () => {
		const result = applyKeys('ac', '\x1b[Db');

		assert.deepEqual(result, { text: 'abc', cursor: 2 });
	});

	it('Removes the letter before the cursor', () => {
		const result = applyKeys('abc', '\x1b[D\x7f');

		assert.deepEqual(result, { text: 'ac', cursor: 1 });
	});

	it('Stays at the start on extra left arrows', () => {
		const result = applyKeys('ab', '\x1b[D\x1b[D\x1b[Dx');

		assert.deepEqual(result, { text: 'xab', cursor: 1 });
	});

	it('Stays at the end on a right arrow', () => {
		const result = applyKeys('ab', '\x1b[Cc');

		assert.deepEqual(result, { text: 'abc', cursor: 3 });
	});

	it('Jumps over a whole emoji', () => {
		const result = applyKeys('a😀', '\x1b[Db');

		assert.deepEqual(result, { text: 'ab😀', cursor: 2 });
	});

	it('Starts from the cursor it is given', () => {
		const result = applyKeys('ac', 'b', 1);

		assert.deepEqual(result, { text: 'abc', cursor: 2 });
	});

	it('Keeps any pasted text exactly as it is', () => {
		for (const text of trickyStrings) {
			assert.equal(applyKeys('', text).text, text, failedOn(text));
		}
	});
});
