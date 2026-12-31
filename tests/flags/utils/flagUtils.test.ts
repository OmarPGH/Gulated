import { describe, it } from 'bun:test';
import assert from 'node:assert/strict';
import { dataTypes, flagsTypes } from '../constants.ts';
import { typeofFlag, splitCombinedFlags, parseFlags, canBeFlagValue } from './index.ts';
import type { DataType } from '../types.ts';

describe('flagUtils', () => {
	describe('typeofFlag', () => {
		it('Long flag', () => {
			assert.equal(typeofFlag('--depth'), flagsTypes.longFlag);
		});		
		it('Short flag', () => {
			assert.equal(typeofFlag('-d'), flagsTypes.shortFlag);
		});
	});
	describe('splitCombinedFlags', () => {
		it('Combined flags', () => {
			assert.deepEqual(splitCombinedFlags(['-sg', '-lcn', '-fm']), ['-s', '-g', '-l', '-c', '-n', '-f', '-m']);
		});
		it('Combined flags & long/short flags between', () => {
			assert.deepEqual(splitCombinedFlags(['-sg', '--depth', '-fm', '-l']), ['-s', '-g', '--depth', '-f', '-m', '-l']);
		});
	});
	describe('parseFlags', () => {
		it('Parse the flags', () => {
			assert.deepEqual(parseFlags('--depth, -d').flags, ['--depth', '-d']);
		});
		it('Parse the long flags', () => {
			assert.deepEqual(parseFlags('--depth, -d').longFlags, ['--depth']);
		});
		it('Parse the short flags', () => {
			assert.deepEqual(parseFlags('--depth, -d').shortFlags, ['-d']);
		});
	});
	describe('canBeFlagValue', () => {
		const optionWithStringDataType = { dataType: dataTypes.string as DataType, longFlags: [], shortFlags: [] };
		const optionWithNumberDataType = { dataType: dataTypes.number as DataType, longFlags: [], shortFlags: [] };
		
		describe('Values that can be flag values', () => {
			it('String', () => {
				assert.equal(canBeFlagValue('value', optionWithStringDataType), true);
			});
			it('Number', () => {
				assert.equal(canBeFlagValue('123', optionWithNumberDataType), true);
			});
		});
		describe('Values that cannot be flag values', () => {
			it('Undefined', () => {
				assert.equal(canBeFlagValue(undefined, optionWithStringDataType), false);
			});
			it('Long flag', () => {
				assert.equal(canBeFlagValue('--depth', optionWithStringDataType), false);
			});
			it('Short flag', () => {
				assert.equal(canBeFlagValue('-d', optionWithStringDataType), false);
			});
		});
	});
});