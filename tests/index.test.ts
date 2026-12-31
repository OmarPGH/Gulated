import { afterEach, beforeEach, describe, it, spyOn, type Mock } from 'bun:test';
import assert from 'node:assert/strict';
import { Input } from '../lib/index.ts';
import { dataTypes } from './constants.ts';
import { promptsByType } from './interactive/prompts/index.ts';
import { trickyStrings, failedOn } from './trickyStrings.ts';
import type { DataType, Settings } from '../lib/types.ts';
import type { PromptsByType } from '../lib/interactive/types.ts';

let prompts: Record<string, Mock<NonNullable<PromptsByType[DataType]>>>;

function createInput(settings: Settings = {}) {
	return new Input()
		.add('--name,-n', dataTypes.string as DataType)
		.add('--age', dataTypes.number as DataType, 18)
		.add('--dry-run', dataTypes.boolean as DataType)
		.addSettings(settings);
}

function askedNames() {
	return Object.values(prompts).flatMap((prompt) => prompt.mock.calls.map(([name]) => name));
}

describe('Input', () => {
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

	describe('Building', () => {
		it('Returns the same input from every setup method', () => {
			const input = new Input();

			assert.equal(input.add('--name', dataTypes.string as DataType), input);
			assert.equal(input.addSettings(), input);
			assert.equal(input.askMissingMessages({}), input);
		});

		it('Throws when a flag cannot be added', () => {
			assert.throws(() => createInput().add('--name', dataTypes.string as DataType));
		});

		it('Merges settings and messages, and the newer ones win', async () => {
			const input = createInput({ askMissing: ['age'] })
				.askMissingMessages({ name: 'Old name?', age: 'Age?' })
				.addSettings({ askMissing: ['name', 'age'] })
				.addSettings()
				.askMissingMessages({ name: 'New name?' });

			await input.get([]);

			assert.deepEqual(prompts.string!.mock.calls, [['name', 'New name?', undefined]]);
			assert.deepEqual(prompts.number!.mock.calls, [['age', 'Age?', 18]]);
		});

		it('Keeps every input separate from the others', async () => {
			createInput({ askMissing: true }).askMissingMessages({ name: 'Name?' });
			const other = new Input().add('--city', dataTypes.string as DataType);

			assert.deepEqual(await other.get([]), {});
			assert.deepEqual(Object.keys(other.options), ['city']);
			assert.deepEqual(other.askMissingMessagesList, {});
			assert.deepEqual(askedNames(), []);
		});
	});

	describe('Getting without questions', () => {
		it('Returns the values from the given arguments', async () => {
			for (const text of trickyStrings.filter((value) => !value.startsWith('-'))) {
				const flags = await createInput().get(['-n', text, '--age', '30', '--dry-run']);

				assert.deepEqual(flags, { name: text, age: 30, dryRun: true }, failedOn(text));
			}
		});

		it('Reads the process arguments when none are given', async () => {
			const original = process.argv;
			process.argv = ['bun', 'script.ts', '--name', 'Omar'];

			try {
				assert.deepEqual(await createInput().get(), { name: 'Omar' });
			} finally {
				process.argv = original;
			}
		});

		it('Asks nothing when askMissing is missing or false', async () => {
			for (const settings of [{}, { askMissing: false }]) {
				assert.deepEqual(await createInput(settings).get([]), {});
			}
			assert.deepEqual(askedNames(), []);
		});

		it('Rejects wrong arguments before asking anything', async () => {
			for (const argv of [['--unknown'], ['--age', 'abc'], ['--dry-run', '--dry-run']]) {
				await assert.rejects(createInput({ askMissing: true }).get(argv));
			}
			assert.deepEqual(askedNames(), []);
		});
	});

	describe('Getting with questions', () => {
		it('Asks only for the missing flags when askMissing is true', async () => {
			const flags = await createInput({ askMissing: true }).get(['--age', '30']);

			assert.deepEqual(flags, { name: 'Omar', age: 30, dryRun: true });
			assert.deepEqual(askedNames().sort(), ['dryRun', 'name']);
		});

		it('Asks only for the listed flags with their messages and default values', async () => {
			for (const message of trickyStrings) {
				prompts.number!.mockClear();

				const flags = await createInput({ askMissing: ['age'] }).askMissingMessages({ age: message }).get([]);

				assert.deepEqual(flags, { age: 20 }, failedOn(message));
				assert.deepEqual(prompts.number!.mock.calls, [['age', message, 18]], failedOn(message));
			}
			assert.deepEqual(prompts.string!.mock.calls, []);
			assert.deepEqual(prompts.boolean!.mock.calls, []);
		});

		it('Rejects an unknown name in askMissing before asking anything', async () => {
			for (const name of ['nope', 'dry', 'dry-run', '--dry-run', 'Name', ...trickyStrings]) {
				await assert.rejects(createInput({ askMissing: ['name', name] }).get([]), failedOn(name));
			}
			assert.deepEqual(askedNames(), []);
		});

		it('Rejects a message for an unknown name, even when nothing is asked', async () => {
			for (const settings of [{}, { askMissing: true }]) {
				await assert.rejects(createInput(settings).askMissingMessages({ nope: 'Nope?' }).get([]));
			}
			assert.deepEqual(askedNames(), []);
		});

		it('Gives a separate result on every call', async () => {
			const input = createInput({ askMissing: ['name'] });

			const first = await input.get([]);
			prompts.string!.mockResolvedValue('Ali');
			const second = await input.get([]);

			assert.deepEqual(first, { name: 'Omar' });
			assert.deepEqual(second, { name: 'Ali' });
		});
	});
});
