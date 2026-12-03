export { dataTypes } from '../constants.ts';

export const flagsTypes = {
	shortFlag: 'SHORTFLAG',
	longFlag: 'LONGFLAG',
};

export const flagSeparator = ',';
export const shortFlagPrefix = '-';
export const longFlagPrefix = '--';

export const shortFlagPattern = /^-[A-Za-z]$/;
export const combinedShortFlagPattern = /^-[A-Za-z]{2,}$/;
export const longFlagPattern = /^--[A-Za-z0-9]+(-[A-Za-z0-9]+)*$/;