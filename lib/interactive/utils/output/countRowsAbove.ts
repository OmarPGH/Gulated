import { charWidth, splitChars } from '../charWidth.ts';

export function countRowsAbove(text: string, columns: number): number {
	let row = 0;
	let col = 0;

	for (const char of splitChars(text)) {
		const width = charWidth(char);

		if (col + width > columns) {
			row++;
			col = 0;
		}

		col += width;
	}

	return row;
}
