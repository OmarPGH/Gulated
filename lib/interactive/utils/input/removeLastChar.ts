import { splitChars } from '../charWidth.ts';

export function removeLastChar(text: string): string {
	return splitChars(text).slice(0, -1).join('');
}
