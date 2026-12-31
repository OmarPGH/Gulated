import { afterEach, beforeEach, describe, it } from 'bun:test';
import assert from 'node:assert/strict';
import { stringPrompt } from './index.ts';
import { stringQuestion } from '../constants/index.ts';
import { mockTerminal } from '../fakeScreen.ts';
import { mockRawMode, press } from '../fakeKeyboard.ts';
import { trickyStrings, failedOn } from '../../trickyStrings.ts';

let terminal: ReturnType<typeof mockTerminal>;
let rawMode: ReturnType<typeof mockRawMode>;

function ask(message = '', defaultVal?: string) {
	return stringPrompt('name', message, defaultVal as string);
}

async function answerWith(keys: string[], defaultVal?: string) {
	const answer = ask('Name?', defaultVal);
	keys.forEach(press);
	return await answer;
}

describe('stringPrompt', () => {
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

			assert.deepEqual(terminal.screen.lines(), [stringQuestion('name')]);

			press('\r');
			await answer;
		});

		it('Asks the given message and shows the typing under it', async () => {
			for (const message of trickyStrings) {
				terminal.restore();
				terminal = mockTerminal(80);
				const answer = ask(message);

				press('Omar');

				assert.deepEqual(terminal.screen.lines(), [message, 'Omar'], failedOn(message));

				press('\r');
				await answer;
			}
		});
	});

	describe('Typed text', () => {
		it('Returns the text as typed, in any language and with its spaces', async () => {
			for (const text of [...trickyStrings, '  spaced  out  ']) {
				assert.equal(await answerWith([text, '\r']), text, failedOn(text));
			}
		});

		it('Keeps number and boolean looking text as strings', async () => {
			for (const text of ['123', '-5.5', 'true', 'false', 'NaN']) {
				assert.equal(await answerWith([text, '\r']), text);
			}
		});

		it('Accepts keys one by one and both kinds of Enter', async () => {
			for (const enter of ['\r', '\n']) {
				assert.equal(await answerWith(['a', 'b', 'c', enter]), 'abc');
			}
		});

		it('Returns an empty string on Enter when nothing is typed', async () => {
			assert.equal(await answerWith(['\r']), '');
		});
	});

	describe('Default value', () => {
		it('Writes the default ready for editing and returns it on Enter', async () => {
			const answer = ask('Name?', 'Omar');

			assert.deepEqual(terminal.screen.lines(), ['Name?', 'Omar']);

			press('\r');

			assert.equal(await answer, 'Omar');
		});

		it('Adds, deletes or replaces parts of the default', async () => {
			assert.equal(await answerWith([' Ali', '\r'], 'Omar'), 'Omar Ali');
			assert.equal(await answerWith(['\x7f', '\r'], 'Omar'), 'Oma');
			assert.equal(await answerWith(['\x1b[D\x1b[D', '-', '\r'], 'Omar'), 'Om-ar');
			assert.equal(await answerWith(['\x15', 'Ali', '\r'], 'Omar'), 'Ali');
		});
	});
});
