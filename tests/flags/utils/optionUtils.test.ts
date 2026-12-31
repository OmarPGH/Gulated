import { describe, it } from 'bun:test';
import assert from 'node:assert/strict';
import { dataTypes } from '../constants.ts';
import { getOptionName, findOption } from './index.ts';
import type { Options, DataType } from '../types.ts';

describe('optionUtils', () => {
	describe('getOptionName', () => {
		it('Names the option after the first long flag even when there is a short flag', () => {
			const longFlags = ['--depth', '--level'];
			const shortFlags = ['-d'];

			const name = getOptionName(longFlags, shortFlags);

			assert.equal(name, 'depth');
		});

		it('Turns a long flag with dashes into a camelCase name', () => {
			const longFlags = ['--save-file-now'];

			const name = getOptionName(longFlags, []);

			assert.equal(name, 'saveFileNow');
		});

		it('Names the option after the first short flag when there are no long flags', () => {
			const shortFlags = ['-d', '-l'];

			const name = getOptionName([], shortFlags);

			assert.equal(name, 'd');
		});

		it('Throws an error when there are no flags at all', () => {
			const getNameWithoutFlags = () => getOptionName([], []);

			assert.throws(getNameWithoutFlags);
		});
	});

	describe('findOption', () => {
		const options: Options = {
			depth: { longFlags: ['--depth', '--level'], shortFlags: ['-d'], dataType: dataTypes.number as DataType },
			save: { longFlags: ['--save'], shortFlags: ['-s'], dataType: dataTypes.boolean as DataType },
		};

		it('Finds the option name by any of its long flags', () => {
			const name = findOption('--level', options);

			assert.equal(name, 'depth');
		});

		it('Finds the option name by its short flag', () => {
			const name = findOption('-s', options);

			assert.equal(name, 'save');
		});

		it('Returns undefined when no option has the flag', () => {
			const name = findOption('--missing', options);

			assert.equal(name, undefined);
		});

		it('Returns undefined when given the option name instead of a flag', () => {
			const name = findOption('depth', options);

			assert.equal(name, undefined);
		});
	});
});
