import { describe, it } from 'bun:test';
import assert from 'node:assert/strict';
import { dataTypes } from '../constants.ts';
import { validateFlag } from './index.ts';
import type { Options, DataType } from '../types.ts';

describe('flagValidation', () => {
	describe('validateFlag', () => {
		const options: Options = {
			depth: { longFlags: ['--depth'], shortFlags: ['-d'], dataType: dataTypes.number as DataType },
			saveFile: { longFlags: ['--save-file'], shortFlags: ['-s'], dataType: dataTypes.string as DataType },
		};

		it('Returns the option name for a registered long flag', () => {
			const name = validateFlag('--depth', options);

			assert.equal(name, 'depth');
		});

		it('Returns the camelCase name for a registered long flag of two words', () => {
			const name = validateFlag('--save-file', options);

			assert.equal(name, 'saveFile');
		});

		it('Returns the option name for a registered short flag', () => {
			const name = validateFlag('-d', options);

			assert.equal(name, 'depth');
		});

		it('Throws an error when the long flag is not registered', () => {
			assert.throws(() => validateFlag('--nope', options));
		});

		it('Throws an error when only the first word matches a registered flag', () => {
			assert.throws(() => validateFlag('--save-folder', options));
		});

		it('Throws an error when only the second word matches a registered flag', () => {
			assert.throws(() => validateFlag('--load-file', options));
		});

		it('Throws an error when neither word matches a registered flag', () => {
			assert.throws(() => validateFlag('--dry-run', options));
		});

		it('Throws an error when the short flag is not registered', () => {
			assert.throws(() => validateFlag('-x', options));
		});

		it('Throws an error when the word has no dashes', () => {
			assert.throws(() => validateFlag('hello', options));
		});
	});
});
