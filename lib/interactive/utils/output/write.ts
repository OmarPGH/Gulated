import { carriageReturn, clearBelowCode, moveUpCode, defaultColumns, tabWidth, tabKey } from '../../constants/index.ts';
import { countRowsAbove } from './countRowsAbove.ts';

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
