import { wideCharPattern, zeroWidthCharPattern } from '../constants/index.ts';

const segmenter = new Intl.Segmenter();

export function splitChars(text: string): string[] {
	return Array.from(segmenter.segment(text), ({ segment }) => segment);
}

export function charWidth(char: string): number {
	if (zeroWidthCharPattern.test(char)) {
		return 0;
	}

	return wideCharPattern.test(char) ? 2 : 1;
}
