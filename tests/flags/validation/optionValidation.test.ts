import { describe, it } from 'bun:test';
import assert from 'node:assert/strict';
import { dataTypes } from '../constants.ts';
import { parseFlags } from '../utils/index.ts';
import { validateOption, validateDataType } from './index.ts';
import type { Options, DataType } from '../types.ts';

describe('optionValidation', () => {
	describe('validateOption', () => {
		const options: Options = {
			depth: { longFlags: ['--depth'], shortFlags: ['-d'], dataType: dataTypes.number as DataType },
			saveFile: { longFlags: ['--save-file'], shortFlags: [], dataType: dataTypes.string as DataType },
		};

		it('Accepts new flags that are written correctly', () => {
			const parsed = parseFlags('--level, -l');

			assert.doesNotThrow(() => validateOption(parsed, options));
		});

		it('Throws an error when a flag has no dashes', () => {
			const parsed = parseFlags('--level, level');

			assert.throws(() => validateOption(parsed, options));
		});

		it('Throws an error when a short flag has more than one letter', () => {
			const parsed = parseFlags('-ll');

			assert.throws(() => validateOption(parsed, options));
		});

		it('Throws an error when a long flag has an underscore', () => {
			const parsed = parseFlags('--log_level');

			assert.throws(() => validateOption(parsed, options));
		});

		it('Throws an error when there is an extra comma', () => {
			const parsed = parseFlags('--level,');

			assert.throws(() => validateOption(parsed, options));
		});

		it('Throws an error when the same flag is written twice', () => {
			const parsed = parseFlags('-l, -l');

			assert.throws(() => validateOption(parsed, options));
		});

		it('Throws an error when a flag is already registered', () => {
			const parsed = parseFlags('--level, -d');

			assert.throws(() => validateOption(parsed, options));
		});

		it('Throws an error when different flags give an already registered name', () => {
			const parsed = parseFlags('--saveFile');

			assert.throws(() => validateOption(parsed, options));
		});
	});

	describe('validateDataType', () => {
		it('Accepts every data type without a default value', () => {
			assert.doesNotThrow(() => validateDataType(dataTypes.string));
			assert.doesNotThrow(() => validateDataType(dataTypes.number));
			assert.doesNotThrow(() => validateDataType(dataTypes.boolean));
		});

		it('Accepts an empty default value that matches the data type', () => {
			assert.doesNotThrow(() => validateDataType(dataTypes.string, ''));
			assert.doesNotThrow(() => validateDataType(dataTypes.number, 0));
			assert.doesNotThrow(() => validateDataType(dataTypes.boolean, false));
		});

		it('Throws an error when the data type does not exist', () => {
			assert.throws(() => validateDataType('array'));
		});

		it('Throws an error when the default value has another type', () => {
			assert.throws(() => validateDataType(dataTypes.number, '3'));
		});
	});
});
