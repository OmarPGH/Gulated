import { afterEach, beforeEach, describe, it } from 'bun:test';
import assert from 'node:assert/strict';
import { numberPrompt } from './index.ts';
import { numberQuestion } from '../constants/index.ts';
import { mockTerminal } from '../fakeScreen.ts';
import { mockRawMode, press } from '../fakeKeyboard.ts';
import { trickyStrings, failedOn } from '../../trickyStrings.ts';

let terminal: ReturnType<typeof mockTerminal>;
let rawMode: ReturnType<typeof mockRawMode>;

function ask(message = '', defaultVal?: number) {
	return numberPrompt('count', message, defaultVal as number);
}

async function answerWith(keys: string[], defaultVal?: number) {
	const answer = ask('Count?', defaultVal);
	keys.forEach(press);
	return await answer;
}

describe('numberPrompt', () => {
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

			assert.deepEqual(terminal.screen.lines(), [numberQuestion('count')]);

			press('1\r');
			await answer;
		});

		it('Asks the given message and shows the typing under it', async () => {
			for (const message of trickyStrings) {
				terminal.restore();
				terminal = mockTerminal(80);
				const answer = ask(message);

				press('42');

				assert.deepEqual(terminal.screen.lines(), [message, '42'], failedOn(message));

				press('\r');
				await answer;
			}
		});
	});

	describe('Valid numbers', () => {
		it('Returns integers, negatives and decimals as numbers', async () => {
			const cases = { '0': 0, '42': 42, '-5': -5, '+7': 7, '3.14': 3.14, '.5': 0.5, '5.': 5, '007': 7 };

			for (const [text, expected] of Object.entries(cases)) {
				assert.equal(await answerWith([text, '\r']), expected);
			}
		});

		it('Ignores the spaces around the number', async () => {
			assert.equal(await answerWith(['  12  ', '\r']), 12);
		});

		it('Accepts hexadecimal, binary, exponent and Infinity', async () => {
			const cases = { '0x10': 16, '0b101': 5, '1e3': 1000, 'Infinity': Infinity, '-Infinity': -Infinity };

			for (const [text, expected] of Object.entries(cases)) {
				assert.equal(await answerWith([text, '\r']), expected);
			}
		});
	});

	describe('Default value', () => {
		it('Writes the default and returns it on Enter, even when it is zero', async () => {
			for (const defaultVal of [0, -3, 2.5]) {
				const answer = ask('Count?', defaultVal);

				assert.equal(terminal.screen.lines().at(-1), String(defaultVal));

				press('\r');

				assert.equal(await answer, defaultVal);
			}
		});

		it('Edits or replaces the default', async () => {
			assert.equal(await answerWith(['3', '\r'], 12), 123);
			assert.equal(await answerWith(['\x7f', '\r'], 12), 1);
			assert.equal(await answerWith(['\x15', '9', '\r'], 12), 9);
		});
	});

	describe('Invalid input', () => {
		it('Throws on text that is not a number', async () => {
			for (const text of ['abc', '12a', '1,5', '1 2', '--1', '1.2.3', 'NaN', ...trickyStrings]) {
				await assert.rejects(answerWith([text, '\r']), failedOn(text));
			}
		});

		it('Throws on an empty answer, spaces only or a deleted default', async () => {
			await assert.rejects(answerWith(['\r']));
			await assert.rejects(answerWith(['   ', '\r']));
			await assert.rejects(answerWith(['\x15', '\r'], 12));
		});
	});
});
