import { afterEach, beforeEach, describe, it } from 'bun:test';
import assert from 'node:assert/strict';
import { listenToStdin } from './index.ts';

const originalRawMode = process.stdin.setRawMode;
let rawModes: boolean[];
let listenersBefore: number;

function press(keys: string) {
	process.stdin.emit('data', Buffer.from(keys));
}

function listenUntil(lastChunk: string, chunks: string[] = []) {
	return listenToStdin<string>((chunk, finish) => {
		chunks.push(chunk);
		if (chunk === lastChunk) finish('finished');
	});
}

describe('listenToStdin', () => {
	beforeEach(() => {
		rawModes = [];
		process.stdin.setRawMode = (mode) => {
			rawModes.push(mode);
			return process.stdin;
		};
		listenersBefore = process.stdin.listenerCount('data');
	});

	afterEach(() => {
		process.stdin.setRawMode = originalRawMode;
	});

	describe('While listening', () => {
		it('Turns raw mode on and starts reading before any key is pressed', async () => {
			process.stdin.pause();

			const answer = listenUntil('q');

			assert.deepEqual(rawModes, [true]);
			assert.equal(process.stdin.isPaused(), false);

			press('q');
			await answer;
		});

		it('Gives every chunk to the handler as text until it finishes', async () => {
			const chunks: string[] = [];
			const answer = listenUntil('q', chunks);

			press('a');
			press('😀 عمر');
			press('\x1b[A');
			press('q');

			assert.equal(await answer, 'finished');
			assert.deepEqual(chunks, ['a', '😀 عمر', '\x1b[A', 'q']);
		});
	});

	describe('After finishing', () => {
		it('Turns raw mode off, pauses and removes its listener', async () => {
			const answer = listenUntil('q');

			press('q');
			await answer;

			assert.deepEqual(rawModes, [true, false]);
			assert.equal(process.stdin.isPaused(), true);
			assert.equal(process.stdin.listenerCount('data'), listenersBefore);
		});

		it('Ignores the keys that come later', async () => {
			const chunks: string[] = [];
			const answer = listenUntil('q', chunks);

			press('q');
			await answer;
			press('a');

			assert.deepEqual(chunks, ['q']);
		});

		it('Works again for a second question', async () => {
			const first = listenUntil('a');
			press('a');
			await first;

			const second = listenUntil('b');
			press('b');

			assert.equal(await second, 'finished');
			assert.deepEqual(rawModes, [true, false, true, false]);
		});
	});

	describe('When the handler fails', () => {
		it('Rejects with the same error and still cleans up', async () => {
			const failure = new Error('boom');
			const answer = listenToStdin(() => {
				throw failure;
			});

			press('a');

			await assert.rejects(answer, (error) => error === failure);
			assert.deepEqual(rawModes, [true, false]);
			assert.equal(process.stdin.isPaused(), true);
			assert.equal(process.stdin.listenerCount('data'), listenersBefore);
		});
	});
});
