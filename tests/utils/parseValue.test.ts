import { describe, it } from 'bun:test';
import assert from 'node:assert/strict';
import { parseValue } from './index.ts';

describe('parseValue', () => {
	it('does not turn a blank number input into zero', () => {
		const blankInput = '   ';

		const result = parseValue(blankInput, 'number');

		assert.deepEqual(result, {});
	});
});
