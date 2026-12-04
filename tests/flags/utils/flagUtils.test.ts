import { describe, it, assert } from 'bun:test';
import assert from 'bun:assert/strict';
import { flagsTypes as FTs, dataTypes as DTs, flagSeparator, combinedShortFlagPattern } from '../constants.ts';
import { typeofFlag, splitCombinedFlags, parseFlags, canBeFlagValue, applyDefaults } from './index.ts';

describe('flagUtils', () => {
	describe('typeofFlag', () => {
		it('longFlag', () => {
			assert.equal(typeofFlag('--depth'), FTs.longFlag);
		});		
		it('shortFlag', () => {
			assert.equal(typeofFlag('-d'), FTs.shortFlag);
		});
	});
	describe('splitCombinedFlags', () => {
		it('combined flags', () => {
			assert.deepEqual(splitCombinedFlags(['-sg', '-lcn', '-fm']), ['-s', '-g', '-l', '-c', '-n', '-f', '-m']);
		});
		it('combined flags & long/short flags between', () => {
			assert.deepEqual(splitCombinedFlags(['-sg', '--depth', '-fm', '-l']), ['-s', '-g', '--depth', '-f', '-m', '-l']);
		});
	});
});