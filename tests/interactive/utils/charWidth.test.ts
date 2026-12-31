import { describe, it } from 'bun:test';
import assert from 'node:assert/strict';
import { charWidth, splitChars } from './index.ts';
import { trickyStrings, failedOn } from '../../trickyStrings.ts';

describe('charWidth', () => {
	describe('splitChars', () => {
		it('Loses nothing from any text', () => {
			for (const text of trickyStrings) {
				assert.equal(splitChars(text).join(''), text, failedOn(text));
			}
		});
		it('Keeps an emoji as one character', () => {
			assert.deepEqual(splitChars('a😀b'), ['a', '😀', 'b']);
		});
		it('Keeps a family emoji as one character', () => {
			assert.equal(splitChars('👨‍👩‍👧').length, 1);
		});
		it('Keeps an arabic letter and its diacritic as one character', () => {
			assert.equal(splitChars('بَ').length, 1);
		});
	});

	describe('charWidth', () => {
		it('Counts 1 column for a latin letter', () => {
			assert.equal(charWidth('a'), 1);
		});
		it('Counts 1 column for an arabic letter with its diacritic', () => {
			assert.equal(charWidth('بَ'), 1);
		});
		it('Counts 2 columns for an emoji', () => {
			assert.equal(charWidth('😀'), 2);
		});
		it('Counts 2 columns for a flag emoji', () => {
			assert.equal(charWidth('🇪🇬'), 2);
		});
		it('Counts 2 columns for a korean letter', () => {
			assert.equal(charWidth('한'), 2);
		});
		it('Counts 0 columns for a diacritic on its own', () => {
			assert.equal(charWidth(String.fromCharCode(0x64e)), 0);
		});
	});
});
