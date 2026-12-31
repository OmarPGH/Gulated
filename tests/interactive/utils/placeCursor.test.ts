import { afterEach, beforeEach, describe, it, spyOn } from 'bun:test';
import assert from 'node:assert/strict';
import { mockTerminal } from '../fakeScreen.ts';
import { redrawText, placeCursor, textUpToCursor } from './index.ts';
import { tabWidth } from '../constants/index.ts';
import { trickyStrings, failedOn } from '../../trickyStrings.ts';

const columns = 10;
let terminal = mockTerminal(columns);

function draw(text: string, cursor: number) {
	redrawText('', text, columns);
	placeCursor(text, cursor, columns);
}

function position() {
	return [terminal.screen.cursorRow, terminal.screen.cursorCol];
}

describe('placeCursor', () => {
	terminal.restore();

	beforeEach(() => {
		terminal = mockTerminal(columns);
	});

	afterEach(() => {
		terminal.restore();
	});

	it('Moves back inside one row', () => {
		draw('hello', 2);

		assert.deepEqual(position(), [0, 2]);
	});

	it('Moves up to an earlier row', () => {
		draw('a'.repeat(25), 3);

		assert.deepEqual(position(), [0, 3]);
	});

	it('Goes to the start of the next row at a row edge', () => {
		draw('a'.repeat(25), 10);

		assert.deepEqual(position(), [1, 0]);
	});

	it('Counts an emoji as two columns', () => {
		draw('😀😀ab', 2);

		assert.deepEqual(position(), [0, 4]);
	});

	it('Writes nothing when the cursor is at the end or after it', () => {
		const spy = spyOn(process.stdout, 'write').mockImplementation(() => true);

		try {
			placeCursor('abc', 3, columns);
			placeCursor('abc', 99, columns);
			placeCursor('', 0, columns);

			assert.equal(spy.mock.calls.length, 0);
		} finally {
			spy.mockRestore();
		}
	});

	it('Goes back to the start of the text', () => {
		draw('a'.repeat(25), 0);

		assert.deepEqual(position(), [0, 0]);
	});

	it('Lands on a wide character that moved down to the next row', () => {
		draw('a'.repeat(9) + '😀b', 9);

		assert.deepEqual(position(), [1, 0]);
	});

	it('Stops right before a wide character', () => {
		draw('a'.repeat(8) + '😀b', 8);

		assert.deepEqual(position(), [0, 8]);
	});

	it('Counts the spaces of a tab before the cursor', () => {
		draw('\tab', 1);

		assert.deepEqual(position(), [0, tabWidth]);
	});

	it('Redraws correctly when the cursor was in the middle', () => {
		const text = 'a'.repeat(25);
		draw(text, 10);
		redrawText(textUpToCursor(text, 10), 'xyz', columns);

		assert.deepEqual(terminal.screen.lines(), ['xyz']);
	});

	it('Goes back to the start of any text', () => {
		for (const text of trickyStrings) {
			terminal.restore();
			terminal = mockTerminal(columns);

			draw(text, 0);

			assert.deepEqual(position(), [0, 0], failedOn(text));
		}
	});
});
