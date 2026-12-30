import { describe, it } from 'bun:test';
import assert from 'node:assert/strict';
import { dataTypes } from '../constants.ts';
import { parseValue } from './index.ts';

describe('parseValue', () => {
	it('Does not turn a blank number input into zero', () => {
		const blankInput = '   ';

		const result = parseValue(blankInput, dataTypes.number);

		assert.deepEqual(result, {});
	});

	it('Keeps a value as it was typed when a string is expected', () => {
		const number = parseValue('007', dataTypes.string);
		const empty = parseValue('', dataTypes.string);

		assert.deepEqual(number, { type: dataTypes.string, parsed: '007' });
		assert.deepEqual(empty, { type: dataTypes.string, parsed: '' });
	});

	it('Turns decimal and negative numbers into numbers', () => {
		const decimal = parseValue('3.5', dataTypes.number);
		const negative = parseValue('-5', dataTypes.number);

		assert.deepEqual(decimal, { type: dataTypes.number, parsed: 3.5 });
		assert.deepEqual(negative, { type: dataTypes.number, parsed: -5 });
	});

	it('Turns hex, exponent and infinity spellings into numbers', () => {
		const hex = parseValue('0x10', dataTypes.number);
		const exponent = parseValue('1e3', dataTypes.number);
		const infinity = parseValue('Infinity', dataTypes.number);

		assert.deepEqual(hex, { type: dataTypes.number, parsed: 16 });
		assert.deepEqual(exponent, { type: dataTypes.number, parsed: 1000 });
		assert.deepEqual(infinity, { type: dataTypes.number, parsed: Infinity });
	});

	it('Reports a word as a string when a number is expected', () => {
		const result = parseValue('abc', dataTypes.number);

		assert.deepEqual(result, { type: dataTypes.string, parsed: 'abc' });
	});

	it('Returns nothing when the value is not a string', () => {
		const notAString = 5 as unknown as string;

		const result = parseValue(notAString, dataTypes.number);

		assert.deepEqual(result, {});
	});
});
