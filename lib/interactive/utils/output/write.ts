import { carriageReturn, clearBelowCode, moveUpCode, defaultColumns } from '../../constants/index.ts';
import { rowsAbove } from './rowsAbove.ts';

export function write(text: string) {
	process.stdout.write(text);
}

export function writeLine(text: string) {
	write(text + '\n');
}

export function getColumns() {
	return process.stdout.columns || defaultColumns;
}

export function rewriteLine(previousText: string, text: string, previousColumns: number) {
	const rows = rowsAbove(previousText, previousColumns);
	const moveUp = rows > 0 ? moveUpCode(rows) : '';

	write(moveUp + carriageReturn + clearBelowCode + text);
}
