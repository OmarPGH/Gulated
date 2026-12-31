import { describe, it } from 'bun:test';
import assert from 'node:assert/strict';
import { dataTypes } from './constants.ts';
import { addFlag } from './index.ts';
import type { Options, DataType } from './types.ts';

const string = dataTypes.string as DataType;
const number = dataTypes.number as DataType;

describe('flags', () => {
	describe('addFlag', () => {
		it('Registers the option with its camelCase name and all of its data', () => {
			const options: Options = {};

			addFlag(options, '--save-file, -s', string, 'notes.txt');

			assert.deepEqual(options, {
				saveFile: { longFlags: ['--save-file'], shortFlags: ['-s'], dataType: string, defaultVal: 'notes.txt' },
			});
		});

		it('Throws an error when the option is not a string', () => {
			const notAString = 5 as unknown as string;

			assert.throws(() => addFlag({}, notAString, string));
		});

		it('Registers nothing when a flag is written wrong', () => {
			const options: Options = {};

			assert.throws(() => addFlag(options, '--depth, depth', number));
			assert.deepEqual(options, {});
		});

		it('Registers nothing when the default value has another type', () => {
			const options: Options = {};

			assert.throws(() => addFlag(options, '--depth', number, '3'));
			assert.deepEqual(options, {});
		});
	});
});
