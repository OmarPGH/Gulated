import { afterEach, beforeEach, describe, it, spyOn } from 'bun:test';
import assert from 'node:assert/strict';
import { readLine } from '../../lib/interactive/utils/readLine.ts';

describe('readLine', () => {
	const rawMode = Object.getOwnPropertyDescriptor(process.stdin, 'setRawMode');
	let output: string;

	beforeEach(() => {
		output = '';
		Object.defineProperty(process.stdin, 'setRawMode', {
			configurable: true,
			value: () => process.stdin,
		});
		spyOn(process.stdin, 'resume').mockImplementation(() => process.stdin);
		spyOn(process.stdin, 'pause').mockImplementation(() => process.stdin);
		spyOn(process.stdout, 'write').mockImplementation((chunk) => {
			output += String(chunk);
			return true;
		});
	});

	afterEach(() => {
		if (rawMode) Object.defineProperty(process.stdin, 'setRawMode', rawMode);
		else Reflect.deleteProperty(process.stdin, 'setRawMode');
		for (const fn of [process.stdin.resume, process.stdin.pause, process.stdout.write]) {
			(fn as unknown as { mockRestore(): void }).mockRestore();
		}
	});

	async function answer(...chunks: string[]) {
		const result = readLine();
		for (const chunk of chunks) process.stdin.emit('data', Buffer.from(chunk));
		return result;
	}

	it('handles one Backspace in its own data chunk', async () => {
		assert.equal(await answer('hi', '\x7f', '\r'), 'h');
	});

	it('handles repeated Backspace in one chunk and redraws the shorter value', async () => {
		assert.equal(await answer('hello', '\x7f\x7f\x7f', '\r'), 'he');
		assert.ok(output.endsWith('\r\x1b[Khe\n'));
	});

	it('ignores extra Backspaces when the input is empty', async () => {
		assert.equal(await answer('a', '\x7f\x7f\r', '\r'), '');
	});

	it('applies mixed keys in order and ends at the first Enter', async () => {
		assert.equal(await answer('ab\x7fc\rignored', '\r'), 'ac');
		assert.ok(output.endsWith('\r\x1b[Kac\n'));
	});

	it('ignores arrow keys without discarding adjacent text', async () => {
		assert.equal(await answer('a\x1b[Ab\x1b[1;5Dc\r', '\r'), 'abc');
	});

	it('ignores an arrow key split across data chunks', async () => {
		assert.equal(await answer('a\x1b[', 'Ab\r', '\r'), 'ab');
	});
});
