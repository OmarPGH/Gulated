export { dataTypes } from '../constants.ts';

export const booleanKeys: Record<string, boolean> = {
	y: true,
	t: true,
	n: false,
	f: false,
};

export const signals = {
	'\u0003': 'SIGINT',
}

export const enterKeys = ['\r', '\n'];
export const backspaceKey = '\x7f';
export const escapeKey = '\x1b';
export const rewriteLineCode = '\r\x1b[K';

import { writeLine } from './utils/index.ts';
export const booleanQuestion = (name: string) => writeLine(`Set true (y/t) or false (n/f) value to ${name}`);
export const stringQuestion = (name: string) => writeLine(`Set a string value to ${name}`);
