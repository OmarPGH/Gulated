import { splitChars } from '../charWidth.ts';
import { removeLastChar } from './removeLastChar.ts';

export function moveCursor(before: string, after: string, direction: string) {
	if (direction === 'left') {
		const lastChar = splitChars(before).at(-1) ?? '';
		return { before: removeLastChar(before), after: lastChar + after };
	}

	if (direction === 'right') {
		const [firstChar = '', ...rest] = splitChars(after);
		return { before: before + firstChar, after: rest.join('') };
	}

	return { before, after };
}
