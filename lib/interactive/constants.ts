export { dataTypes } from '../constants.ts';

export const booleanKeys: Record<string, boolean> = {
	y: true,
	t: true,
	n: false,
	f: false,
};

export const signals: Record<string, string> = {
	'\u0003': 'SIGINT',
}

export const inputStatus = {
	done: 'done',
	cancelled: 'cancelled',
} as const;

export const enterKeys = ['\r', '\n'];
export const backspaceKey = '\x7f';
export const escapeKey = '\x1b';
export const carriageReturn = '\r';
export const clearBelowCode = '\x1b[J';
export const moveUpCode = (rows: number) => `\x1b[${rows}A`;
export const defaultColumns = 80;

export const booleanQuestion = (name: string) => `Set true (y/t) or false (n/f) value to ${name}`;
export const stringQuestion = (name: string) => `Set a string value to ${name}`;

export const wideCharPattern = /\p{Emoji_Presentation}|\uFE0F|\p{Script=Han}|\p{Script=Hiragana}|\p{Script=Katakana}|\p{Script=Hangul}|[\uFF01-\uFF60\uFFE0-\uFFE6]/u;
export const zeroWidthCharPattern = /^\p{M}/u;
