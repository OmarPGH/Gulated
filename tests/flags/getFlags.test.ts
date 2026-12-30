import { describe, it } from 'bun:test';
import assert from 'node:assert/strict';
import { dataTypes } from './constants.ts';
import { addFlag, getFlags } from './index.ts';
import type { Options, DataType } from './types.ts';

const string = dataTypes.string as DataType;
const number = dataTypes.number as DataType;
const boolean = dataTypes.boolean as DataType;

describe('flags', () => {
	describe('getFlags', () => {
		const options: Options = {};
		addFlag(options, '--name, -n', string);
		addFlag(options, '--depth, -d', number, 2);
		addFlag(options, '--retries', number, 0);
		addFlag(options, '--save-file', string);
		addFlag(options, '--all, -a', boolean);
		addFlag(options, '-b', boolean);

		it('Returns nothing when there is no input, even with default values', () => {
			const result = getFlags(options, []);

			assert.deepEqual(result, {});
		});

		it('Keeps a string value exactly as it was typed', () => {
			const result = getFlags(options, ['--name', '007']);

			assert.deepEqual(result, { name: '007' });
		});

		it('Accepts an empty string as a value', () => {
			const result = getFlags(options, ['--name', '']);

			assert.deepEqual(result, { name: '' });
		});

		it('Reads a negative number as a value and not as a flag', () => {
			const result = getFlags(options, ['-d', '-5']);

			assert.deepEqual(result, { depth: -5 });
		});

		it('Sets a boolean flag to true', () => {
			const result = getFlags(options, ['--all']);

			assert.deepEqual(result, { all: true });
		});

		it('Splits combined short flags', () => {
			const result = getFlags(options, ['-ab']);

			assert.deepEqual(result, { all: true, b: true });
		});

		it('Reads a long flag of two words', () => {
			const result = getFlags(options, ['--save-file', 'notes.txt']);

			assert.deepEqual(result, { saveFile: 'notes.txt' });
		});

		it('Reads several options together', () => {
			const result = getFlags(options, ['-n', 'omar', '--depth', '3', '-a']);

			assert.deepEqual(result, { name: 'omar', depth: 3, all: true });
		});

		it('Uses the default value when the flag has no value, even if the default is zero', () => {
			const result = getFlags(options, ['--depth']);
			const resultWithZero = getFlags(options, ['--retries']);

			assert.deepEqual(result, { depth: 2 });
			assert.deepEqual(resultWithZero, { retries: 0 });
		});

		it('Uses the default value when another flag comes right after', () => {
			const result = getFlags(options, ['-d', '-a']);

			assert.deepEqual(result, { depth: 2, all: true });
		});

		it('Throws an error when the flag has no value and no default', () => {
			assert.throws(() => getFlags(options, ['--name']));
		});

		it('Throws an error when the value has another type', () => {
			assert.throws(() => getFlags(options, ['--depth', 'abc']));
		});

		it('Throws an error when a number value is empty', () => {
			assert.throws(() => getFlags(options, ['--depth', '']));
		});

		it('Throws an error when a word comes after a boolean flag', () => {
			assert.throws(() => getFlags(options, ['--all', 'yes']));
		});

		it('Throws an error when the same option is used twice', () => {
			assert.throws(() => getFlags(options, ['--depth', '1', '-d', '2']));
		});

		it('Throws an error when the flag is not registered', () => {
			assert.throws(() => getFlags(options, ['--nope']));
		});
	});
});
