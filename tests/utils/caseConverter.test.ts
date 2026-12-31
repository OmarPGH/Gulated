import { describe, it } from 'bun:test';
import assert from 'node:assert/strict';
import { toCamelCase } from './index.ts';

describe('caseConverter', () => {
	describe('toCamelCase', () => {
		it('Turns two words into camelCase', () => {
			assert.equal(toCamelCase('hello-world'), 'helloWorld');
		});

		it('Turns more than two words into camelCase', () => {
			assert.equal(toCamelCase('hello-case-converter-hello-world'), 'helloCaseConverterHelloWorld');
		});

		it('Turns a long sentence with numbers into camelCase', () => {
			assert.equal(toCamelCase('save-2-files-in-folder-v3-before-10-pm'), 'save2FilesInFolderV3Before10Pm');
		});

		it('Leaves a single word as it is', () => {
			assert.equal(toCamelCase('depth'), 'depth');
		});

		it('Leaves a word that is already camelCase as it is', () => {
			assert.equal(toCamelCase('saveFile'), 'saveFile');
		});

		it('Keeps the number when a part has a digit', () => {
			assert.equal(toCamelCase('save-v2'), 'saveV2');
		});
	});
});
