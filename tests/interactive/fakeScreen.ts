import { spyOn } from 'bun:test';
import { splitChars, charWidth } from './utils/index.ts';

const controlPattern = /(\x1b\[\d*[ACJ]|\r|\n)/;

export function createFakeScreen(columns: number) {
	let rows: string[][] = [[]];
	let row = 0;
	let col = 0;

	function writeChar(char: string) {
		const width = charWidth(char);

		if (width === 0) {
			const cells = rows[row]!;
			const last = cells.findLastIndex((cell) => cell !== '');
			if (last >= 0) {
				cells[last] += char;
			}
			return;
		}

		if (col + width > columns) {
			row++;
			col = 0;
		}

		rows[row] ??= [];
		rows[row]![col] = char;
		for (let i = 1; i < width; i++) {
			rows[row]![col + i] = '';
		}
		col += width;
	}

	function clearBelow() {
		rows[row] = (rows[row] ?? []).slice(0, col);
		rows = rows.slice(0, row + 1);
	}

	function handle(piece: string) {
		const move = /^\x1b\[(\d*)A$/.exec(piece);

		const right = /^\x1b\[(\d+)C$/.exec(piece);

		if (right) {
			col += Number(right[1]);
		} else if (move) {
			row = Math.max(row - Number(move[1] || 1), 0);
		} else if (piece === '\x1b[J') {
			clearBelow();
		} else if (piece === '\r') {
			col = 0;
		} else if (piece === '\n') {
			row++;
			col = 0;
			rows[row] ??= [];
		} else {
			splitChars(piece).forEach(writeChar);
		}
	}

	return {
		write(data: string) {
			data.split(controlPattern).filter(Boolean).forEach(handle);
		},
		resize(newColumns: number) {
			columns = newColumns;
		},
		lines() {
			const lines = rows.map((cells) => cells.join('').trimEnd());
			while (lines.length > 0 && lines.at(-1) === '') {
				lines.pop();
			}
			return lines;
		},
		get cursorCol() {
			return col;
		},
		get cursorRow() {
			return row;
		},
	};
}

export function mockTerminal(columns: number) {
	const screen = createFakeScreen(columns);
	const original = Object.getOwnPropertyDescriptor(process.stdout, 'columns');

	Object.defineProperty(process.stdout, 'columns', { value: columns, configurable: true, writable: true });
	const spy = spyOn(process.stdout, 'write').mockImplementation((data: string | Uint8Array) => {
		screen.write(String(data));
		return true;
	});

	return {
		screen,
		resize(newColumns: number) {
			screen.resize(newColumns);
			Object.defineProperty(process.stdout, 'columns', { value: newColumns, configurable: true, writable: true });
		},
		restore() {
			spy.mockRestore();
			if (original) {
				Object.defineProperty(process.stdout, 'columns', original);
			} else {
				delete (process.stdout as { columns?: number }).columns;
			}
		},
	};
}
