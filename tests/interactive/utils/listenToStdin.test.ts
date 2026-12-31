import { afterEach, beforeEach, describe, it, spyOn } from 'bun:test';
import assert from 'node:assert/strict';
import { listenToStdin } from './index.ts';
import { mockRawMode, press } from '../fakeKeyboard.ts';
import { trickyStrings } from '../../trickyStrings.ts';

let rawMode: ReturnType<typeof mockRawMode>;
let listenersBefore: number;
let resume: ReturnType<typeof spyOn>;
let pause: ReturnType<typeof spyOn>;

function listenUntil(lastChunk: string, chunks: string[] = []) {
	return listenToStdin<string>((chunk, finish) => {
		chunks.push(chunk);
		if (chunk === lastChunk) finish('finished');
	});
}

describe('listenToStdin', () => {
	beforeEach(() => {
		rawMode = mockRawMode();
		listenersBefore = process.stdin.listenerCount('data');
		process.stdin.pause();
		resume = spyOn(process.stdin, 'resume');
		pause = spyOn(process.stdin, 'pause');
	});

	afterEach(() => {
		rawMode.restore();
		resume.mockRestore();
		pause.mockRestore();
	});

	describe('While listening', () => {
		it('Turns raw mode on and starts reading before any key is pressed', async () => {
			const answer = listenUntil('q');

			assert.deepEqual(rawMode.modes, [true]);
			assert.ok(resume.mock.calls.length > 0);

			press('q');
			await answer;
		});

		it('Gives every chunk to the handler as text until it finishes', async () => {
			const chunks: string[] = [];
			const answer = listenUntil('q', chunks);

			trickyStrings.forEach(press);
			press('\x1b[A');
			press('q');

			assert.equal(await answer, 'finished');
			assert.deepEqual(chunks, [...trickyStrings, '\x1b[A', 'q']);
		});
	});

	describe('After finishing', () => {
		it('Turns raw mode off, pauses and removes its listener', async () => {
			const answer = listenUntil('q');

			press('q');
			await answer;

			assert.deepEqual(rawMode.modes, [true, false]);
			assert.equal(pause.mock.calls.length, 1);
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
			assert.deepEqual(rawMode.modes, [true, false, true, false]);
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
			assert.deepEqual(rawMode.modes, [true, false]);
			assert.equal(pause.mock.calls.length, 1);
			assert.equal(process.stdin.listenerCount('data'), listenersBefore);
		});
	});
});
