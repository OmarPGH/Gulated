import { carriageReturn, clearBelowCode, moveUpCode, moveRightCode, defaultColumns, tabWidth, tabKey } from '../../constants/index.ts';
import { countRowsAbove, endPosition } from './countRowsAbove.ts';
import { splitChars, charWidth } from '../charWidth.ts';

export function write(text: string) {
	process.stdout.write(text);
}

export function writeLine(text: string) {
	write(text + '\n');
}

export function getColumns() {
	return process.stdout.columns || defaultColumns;
}

export function toScreenText(text: string) {
	return text.replaceAll(tabKey, ' '.repeat(tabWidth));
}

export function redrawText(previousText: string, text: string, previousColumns: number) {
	const rows = countRowsAbove(toScreenText(previousText), previousColumns);
	const moveUp = rows > 0 ? moveUpCode(rows) : '';

	write(moveUp + carriageReturn + clearBelowCode + toScreenText(text));
}

export function textUpToCursor(text: string, cursor: number) {
	const chars = splitChars(text);
	const before = toScreenText(chars.slice(0, cursor).join(''));
	const [charAtCursor = ''] = splitChars(toScreenText(chars[cursor] ?? ''));

	return before + charAtCursor;
}

export function placeCursor(text: string, cursor: number, columns: number) {
	if (cursor >= splitChars(text).length) {
		return;
	}

	const upToCursor = textUpToCursor(text, cursor);
	const target = endPosition(upToCursor, columns);
	const col = target.col - charWidth(splitChars(upToCursor).at(-1)!);
	const rows = countRowsAbove(toScreenText(text), columns) - target.row;

	write((rows > 0 ? moveUpCode(rows) : '') + carriageReturn + (col > 0 ? moveRightCode(col) : ''));
}
