import { afterEach, beforeEach, describe, it, spyOn } from 'bun:test';
import assert from 'node:assert/strict';
import { mockTerminal } from '../fakeScreen.ts';
import { readLine } from './index.ts';

const columns = 10;
const left = '\x1b[D';
const originalRawMode = process.stdin.setRawMode;
let terminal: ReturnType<typeof mockTerminal>;

function press(keys: string) {
	process.stdin.emit('data', Buffer.from(keys));
}

describe('readLine', () => {
	beforeEach(() => {
		terminal = mockTerminal(columns);
		process.stdin.setRawMode = () => process.stdin;
	});

	afterEach(() => {
		terminal.restore();
		process.stdin.setRawMode = originalRawMode;
	});

	it('Returns the whole text on Enter with the cursor in the middle', async () => {
		const answer = readLine('a'.repeat(25));

		press(left.repeat(20));
		press('\r');

		assert.equal(await answer, 'a'.repeat(25));
		assert.equal(terminal.screen.cursorRow, 3);
		assert.equal(terminal.screen.cursorCol, 0);
	});

	it('Keeps the cursor on its letter after the terminal gets wider', async () => {
		const answer = readLine('a'.repeat(25));
		press(left.repeat(10));

		terminal.resize(20);
		process.stdout.emit('resize');

		assert.deepEqual(terminal.screen.lines(), ['a'.repeat(20), 'a'.repeat(5)]);
		assert.equal(terminal.screen.cursorRow, 0);
		assert.equal(terminal.screen.cursorCol, 15);

		press('\r');
		await answer;
	});

	it('Removes its listeners after the answer is given', async () => {
		const countListeners = () => [process.stdin.listenerCount('data'), process.stdout.listenerCount('resize')];
		const countBefore = countListeners();
		const answer = readLine('abc');

		press('\r');
		await answer;

		assert.deepEqual(countListeners(), countBefore);
	});

	it('Goes to a new line and exits the program on Ctrl+C', async () => {
		const exit = spyOn(process, 'exit').mockImplementation(() => undefined as never);
		const answer = readLine('abc');

		try {
			press('\x03');

			assert.deepEqual(exit.mock.calls.map(([code]) => code), [130]);
			assert.equal(terminal.screen.cursorRow, 1);
		} finally {
			exit.mockRestore();
			press('\r');
			await answer;
		}
	});
});
