import { afterEach, beforeEach, describe, it, spyOn } from 'bun:test';
import assert from 'node:assert/strict';
import { readChoice } from './index.ts';
import { booleanAnswers } from '../constants/index.ts';

const originalRawMode = process.stdin.setRawMode;

function press(keys: string) {
	process.stdin.emit('data', Buffer.from(keys));
}

function askYesNo(defaultVal?: boolean) {
	return readChoice((key) => booleanAnswers[key], defaultVal);
}

describe('readChoice', () => {
	beforeEach(() => {
		process.stdin.setRawMode = () => process.stdin;
	});

	afterEach(() => {
		process.stdin.setRawMode = originalRawMode;
	});

	describe('Typed answers', () => {
		it('Returns the answer of the pressed key, small or capital', async () => {
			for (const [key, expected] of Object.entries(booleanAnswers)) {
				for (const pressed of [key, key.toUpperCase()]) {
					const answer = askYesNo();

					press(pressed);

					assert.deepEqual(await answer, { answer: expected });
				}
			}
		});

		it('Keeps waiting on wrong keys and arrows', async () => {
			const answer = askYesNo();

			press('z');
			press(' 1ع😀');
			press('\x1b[A\x1b[B\x1b[C\x1b[D');
			press('n');

			assert.deepEqual(await answer, { answer: false });
		});

		it('Takes the first right key of a chunk', async () => {
			const answer = askYesNo();

			press('zny');

			assert.deepEqual(await answer, { answer: false });
		});

		it('Does not mark a typed answer as the default, even when they are equal', async () => {
			const answer = askYesNo(true);

			press('y');

			assert.deepEqual(await answer, { answer: true });
		});

		it('Works with choices that are not booleans', async () => {
			const choices: Record<string, string | null> = { c: 'close', d: null };
			const close = readChoice((key) => choices[key]);
			press('c');
			const first = await close;

			const nothing = readChoice((key) => choices[key]);
			press('d');

			assert.deepEqual(first, { answer: 'close' });
			assert.deepEqual(await nothing, { answer: null });
		});
	});

	describe('Enter', () => {
		it('Returns the default on both kinds of Enter, even when it is false', async () => {
			for (const enter of ['\r', '\n']) {
				const answer = askYesNo(false);

				press(enter);

				assert.deepEqual(await answer, { answer: false, isDefault: true });
			}
		});

		it('Keeps waiting when there is no default', async () => {
			const answer = askYesNo();

			press('\r');
			press('\n');
			press('y');

			assert.deepEqual(await answer, { answer: true });
		});
	});

	describe('Ctrl+C', () => {
		it('Exits the program with code 130', async () => {
			const exit = spyOn(process, 'exit').mockImplementation(() => undefined as never);
			const answer = askYesNo();

			try {
				press('\x03');

				assert.deepEqual(exit.mock.calls.map(([code]) => code), [130]);
			} finally {
				exit.mockRestore();
				press('y');
				await answer;
			}
		});
	});
});
