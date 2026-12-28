import { afterEach, beforeEach, describe, it } from 'bun:test';
import assert from 'node:assert/strict';
import { mockTerminal } from '../fakeScreen.ts';
import { redrawText, placeCursor, textUpToCursor } from './index.ts';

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

	it('Redraws correctly when the cursor was in the middle', () => {
		const text = 'a'.repeat(25);
		draw(text, 10);
		redrawText(textUpToCursor(text, 10), 'xyz', columns);

		assert.deepEqual(terminal.screen.lines(), ['xyz']);
	});
});
