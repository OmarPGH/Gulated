import { afterEach, beforeEach, describe, it, spyOn, type Mock } from 'bun:test';
import assert from 'node:assert/strict';
import { askMissingFlags } from '../../lib/interactive/askMissingFlags.ts';
import { promptsByType } from './prompts/index.ts';
import { dataTypes } from './constants/index.ts';
import { mockTerminal } from './fakeScreen.ts';
import { mockRawMode, press } from './fakeKeyboard.ts';
import type { Args, DataType, Messages, Options } from '../../lib/types.ts';
import type { PromptsByType } from '../../lib/interactive/types.ts';
import { trickyStrings, failedOn } from '../trickyStrings.ts';

let prompts: Record<string, Mock<NonNullable<PromptsByType[DataType]>>>;

function option(dataType: string, defaultVal?: unknown) {
	return { longFlags: [], shortFlags: [], dataType: dataType as DataType, defaultVal };
}

async function ask(options: Options, flags: Args = {}, askMissing: boolean | string[] = true, messages: Messages = {}) {
	await askMissingFlags(options, flags, messages, askMissing);
	return flags;
}

const messages = [...trickyStrings, 'First line\nالسطر التاني 🇪🇬'];

function askedNames() {
	return Object.values(prompts).flatMap((prompt) => prompt.mock.calls.map(([name]) => name));
}

describe('askMissingFlags', () => {
	beforeEach(() => {
		prompts = {
			boolean: spyOn(promptsByType, 'boolean').mockResolvedValue(true),
			string: spyOn(promptsByType, 'string').mockResolvedValue('Omar'),
			number: spyOn(promptsByType, 'number').mockResolvedValue(20),
		};
	});

	afterEach(() => {
		Object.values(prompts).forEach((prompt) => prompt.mockRestore());
	});

	describe('Which flags are asked', () => {
		it('Asks for every missing flag when askMissing is true', async () => {
			const flags = await ask({ debug: option(dataTypes.boolean), name: option(dataTypes.string), age: option(dataTypes.number) });

			assert.deepEqual(flags, { debug: true, name: 'Omar', age: 20 });
		});

		it('Asks only for the exact names in the list, even when other names look alike', async () => {
			const options = { dry: option(dataTypes.string), 'dry-run': option(dataTypes.string), run: option(dataTypes.string) };

			const flags = await ask(options, {}, ['dry-run', 'unknown']);

			assert.deepEqual(flags, { 'dry-run': 'Omar' });
			assert.deepEqual(askedNames(), ['dry-run']);
			assert.deepEqual(await ask(options, {}, ['dry']), { dry: 'Omar' });
		});

		it('Asks nothing when the list or the options are empty', async () => {
			assert.deepEqual(await ask({ name: option(dataTypes.string) }, {}, []), {});
			assert.deepEqual(await ask({}), {});
			assert.deepEqual(askedNames(), []);
		});

		it('Skips flags that already have a value, including false, zero and empty text', async () => {
			const options = { debug: option(dataTypes.boolean), age: option(dataTypes.number), name: option(dataTypes.string) };

			const flags = await ask(options, { debug: false, age: 0, name: '' });

			assert.deepEqual(flags, { debug: false, age: 0, name: '' });
			assert.deepEqual(askedNames(), []);
		});
	});

	describe('What the prompt receives', () => {
		it('Gives each type its own prompt with the name and the default value', async () => {
			await ask({ debug: option(dataTypes.boolean, false), age: option(dataTypes.number, 0), name: option(dataTypes.string, '') });

			assert.deepEqual(prompts.boolean!.mock.calls, [['debug', '', false]]);
			assert.deepEqual(prompts.number!.mock.calls, [['age', '', 0]]);
			assert.deepEqual(prompts.string!.mock.calls, [['name', '', '']]);
		});

		it('Gives each flag its own message and empty text when there is none', async () => {
			const options = { name: option(dataTypes.string), city: option(dataTypes.string) };

			await ask(options, {}, true, { name: 'What is your name?' });

			assert.deepEqual(prompts.string!.mock.calls, [['name', 'What is your name?', undefined], ['city', '', undefined]]);
		});

		it('Prints tricky messages on the screen exactly as written', async () => {
			prompts.string!.mockRestore();
			const rawMode = mockRawMode();

			try {
				for (const message of messages) {
					const terminal = mockTerminal(80);

					try {
						const answer = ask({ name: option(dataTypes.string) }, {}, true, { name: message });

						assert.deepEqual(terminal.screen.lines(), message.split('\n'), failedOn(message));

						press('\r');
						await answer;
					} finally {
						terminal.restore();
					}
				}
			} finally {
				rawMode.restore();
			}
		});
	});

	describe('Answers', () => {
		it('Stores false, zero and empty text as real answers', async () => {
			prompts.boolean!.mockResolvedValue(false);
			prompts.number!.mockResolvedValue(0);
			prompts.string!.mockResolvedValue('');

			const flags = await ask({ debug: option(dataTypes.boolean), age: option(dataTypes.number), name: option(dataTypes.string) });

			assert.deepEqual(flags, { debug: false, age: 0, name: '' });
		});

		it('Does not add the flag when the answer is undefined', async () => {
			prompts.string!.mockResolvedValue(undefined);

			const flags = await ask({ name: option(dataTypes.string) });

			assert.equal('name' in flags, false);
		});
	});

	describe('Order and errors', () => {
		it('Asks one question at a time following the options order, not the list order', async () => {
			const events: string[] = [];
			prompts.string!.mockImplementation(async (name) => {
				events.push(`start ${name}`);
				await Bun.sleep(1);
				events.push(`end ${name}`);
				return name;
			});

			await ask({ first: option(dataTypes.string), second: option(dataTypes.string) }, {}, ['second', 'first']);

			assert.deepEqual(events, ['start first', 'end first', 'start second', 'end second']);
		});

		it('Stops at a failing prompt and keeps the earlier answers', async () => {
			prompts.number!.mockRejectedValue(new Error('bad number'));
			const options = { name: option(dataTypes.string), age: option(dataTypes.number), debug: option(dataTypes.boolean) };
			const flags: Args = {};

			await assert.rejects(ask(options, flags));

			assert.deepEqual(flags, { name: 'Omar' });
			assert.deepEqual(prompts.boolean!.mock.calls, []);
		});

		it('Skips a type that has no prompt and continues', async () => {
			const flags = await ask({ list: option('array'), name: option(dataTypes.string) });

			assert.deepEqual(flags, { name: 'Omar' });
		});
	});
});
