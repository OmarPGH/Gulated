import { describe, it } from 'bun:test';
import assert from 'node:assert/strict';
import { inputStatus } from './index.ts';

describe('inputStatus', () => {
	it('Uses the word done for a finished input', () => {
		assert.equal(inputStatus.done, 'done');
	});

	it('Uses the word cancelled for a cancelled input', () => {
		assert.equal(inputStatus.cancelled, 'cancelled');
	});
});
