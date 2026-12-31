import { afterEach, beforeEach, describe, it, spyOn } from 'bun:test';
import assert from 'node:assert/strict';
import { booleanPrompt } from './index.ts';
import { booleanQuestion } from '../constants/index.ts';
import { mockTerminal } from '../fakeScreen.ts';
import { mockRawMode, press } from '../fakeKeyboard.ts';
import { trickyStrings, failedOn } from '../../trickyStrings.ts';

let terminal: ReturnType<typeof mockTerminal>;
let rawMode: ReturnType<typeof mockRawMode>;

function ask(message = '', defaultVal?: boolean) {
	return booleanPrompt('debug', message, defaultVal as boolean);
}

describe('booleanPrompt', () => {
	beforeEach(() => {
		terminal = mockTerminal(80);
		rawMode = mockRawMode();
	});

	afterEach(() => {
		terminal.restore();
		rawMode.restore();
	});

	describe('Question', () => {
		it('Asks the default question when there is no message', async () => {
			const answer = ask();

			assert.deepEqual(terminal.screen.lines(), [booleanQuestion('debug')]);

			press('y');
			await answer;
		});

		it('Asks the given message in any language and on many lines', async () => {
			for (const message of [...trickyStrings, 'First line\nSecond line']) {
				const answer = ask(message);
				press('y');
				await answer;

				assert.deepEqual(terminal.screen.lines().slice(-message.split('\n').length - 1, -1), message.split('\n'), failedOn(message));
			}
		});
	});

	describe('Default hint', () => {
		it('Shows Yes or No under the question according to the default', async () => {
			for (const [defaultVal, hint] of [[true, 'Default: Yes'], [false, 'Default: No']] as const) {
				const answer = ask('Debug?', defaultVal);

				assert.equal(terminal.screen.lines().at(-1), hint);

				press('\r');
				await answer;
			}
		});

		it('Shows nothing under the question when there is no default', async () => {
			const answer = ask('Debug?');

			assert.deepEqual(terminal.screen.lines(), ['Debug?']);

			press('y');
			await answer;
		});
	});

	describe('Answer', () => {
		it('Returns the typed answer and writes it instead of the hint', async () => {
			const cases = [
				['y', true, 'You selected: Yes'],
				['T', true, 'You selected: Yes'],
				['n', false, 'You selected: No'],
				['F', false, 'You selected: No'],
			] as const;

			for (const [key, expected, line] of cases) {
				const answer = ask('Debug?', !expected);

				press(key);

				assert.equal(await answer, expected);
				assert.equal(terminal.screen.lines().at(-1), line);
				assert.equal(terminal.screen.lines().at(-2), 'Debug?');
			}
		});

		it('Returns the default on Enter and marks it as the default', async () => {
			for (const [defaultVal, line] of [[true, 'You selected: Yes (default)'], [false, 'You selected: No (default)']] as const) {
				const answer = ask('Debug?', defaultVal);

				press('\r');

				assert.equal(await answer, defaultVal);
				assert.equal(terminal.screen.lines().at(-1), line);
			}
		});

		it('Keeps waiting on Enter and wrong keys when there is no default', async () => {
			const answer = ask('Debug?');

			press('\r');
			press('x');
			press(' ');
			press('n');

			assert.equal(await answer, false);
			assert.deepEqual(terminal.screen.lines(), ['Debug?', 'You selected: No']);
		});

		it('Leaves the cursor at the start of a new line', async () => {
			const answer = ask('Debug?');

			press('y');
			await answer;

			assert.equal(terminal.screen.cursorRow, 2);
			assert.equal(terminal.screen.cursorCol, 0);
		});
	});

	describe('Narrow terminal', () => {
		it('Replaces every row of a wrapped hint', async () => {
			for (const columns of [8, 5, 1]) {
				terminal.restore();
				terminal = mockTerminal(columns);
				const answer = ask('?', true);

				press('n');
				await answer;

				assert.equal(terminal.screen.lines()[0], '?');
				assert.equal(terminal.screen.lines().slice(1).join('').replaceAll(' ', ''), 'Youselected:No');
			}
		});
	});

	describe('Ctrl+C', () => {
		it('Exits the program with code 130', async () => {
			const exit = spyOn(process, 'exit').mockImplementation(() => undefined as never);
			const answer = ask('Debug?');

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
