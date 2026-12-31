import { afterEach, describe, it, spyOn } from 'bun:test';
import assert from 'node:assert/strict';
import { mockTerminal } from '../fakeScreen.ts';
import { write, writeLine, getColumns } from './index.ts';
import { defaultColumns } from '../constants/index.ts';
import { trickyStrings, failedOn } from '../../trickyStrings.ts';

function printedBy(print: () => void) {
	const spy = spyOn(process.stdout, 'write').mockImplementation(() => true);

	try {
		print();
		return spy.mock.calls.map(([data]) => data);
	} finally {
		spy.mockRestore();
	}
}

describe('write', () => {
	describe('Printing', () => {
		it('Prints the text exactly as it is given', () => {
			const texts = [...trickyStrings, 'a\tb \x1b[J'];

			for (const text of texts) {
				assert.deepEqual(printedBy(() => write(text)), [text], failedOn(text));
			}
		});

		it('Adds a new line after the text, even when the text is empty', () => {
			const printed = printedBy(() => {
				writeLine('hello');
				writeLine('');
			});

			assert.deepEqual(printed, ['hello\n', '\n']);
		});
	});

	describe('getColumns', () => {
		let terminal: ReturnType<typeof mockTerminal>;

		afterEach(() => {
			terminal.restore();
		});

		it('Returns the width of the terminal, also after it changes', () => {
			terminal = mockTerminal(40);
			const before = getColumns();

			terminal.resize(120);
			const after = getColumns();

			assert.equal(before, 40);
			assert.equal(after, 120);
		});

		it('Returns the default width when the terminal does not have one', () => {
			terminal = mockTerminal(0);
			const zeroWidth = getColumns();

			terminal.resize(undefined as unknown as number);
			const noWidth = getColumns();

			assert.equal(zeroWidth, defaultColumns);
			assert.equal(noWidth, defaultColumns);
		});
	});
});
