import { describe, it } from 'bun:test';
import assert from 'node:assert/strict';
import { toCamelCase } from './index.ts';

describe('caseConverter', () => {
	describe('toCamelCase', () => {
		it('With 2 words', () => {
			assert.equal(toCamelCase('hello-world'), 'helloWorld');
		});
		it('With more than 2 words', () => {
			assert.equal(toCamelCase('hello-case-converter-hello-world'), 'helloCaseConverterHelloWorld');
		});
	});
});