import { describe, it } from 'bun:test';
import assert from 'node:assert/strict';
import { dataTypes } from '../constants.ts';
import { validateValueType } from './index.ts';

describe('valueValidation', () => {
	describe('validateValueType', () => {
		it('Accepts a value that has the expected type', () => {
			assert.doesNotThrow(() => validateValueType('depth', dataTypes.number, dataTypes.number));
		});

		it('Throws an error when the value has another type', () => {
			assert.throws(() => validateValueType('depth', dataTypes.number, dataTypes.string));
		});

		it('Throws an error when the value has no type', () => {
			assert.throws(() => validateValueType('saveFile', dataTypes.number, undefined));
		});
	});
});
