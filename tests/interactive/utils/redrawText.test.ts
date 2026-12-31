import { afterEach, describe, it } from 'bun:test';
import assert from 'node:assert/strict';
import { mockTerminal } from '../fakeScreen.ts';
import { redrawText, writeLine, removeLastChar } from './index.ts';
import { trickyStrings, failedOn } from '../../trickyStrings.ts';

const columns = 20;
let terminal = mockTerminal(columns);

function redraw(previousText: string, text: string) {
	redrawText(previousText, text, columns);
}

function typeText(text: string) {
	let previousText = '';

	for (const char of Array.from(new Intl.Segmenter().segment(text), ({ segment }) => segment)) {
		const nextText = previousText + char;
		redraw(previousText, nextText);
		previousText = nextText;
	}

	return previousText;
}

describe('redrawText', () => {
	afterEach(() => {
		terminal.restore();
	});

	function setup() {
		terminal = mockTerminal(columns);
		return terminal.screen;
	}

	describe('short text', () => {
		it('Shows one row', () => {
			const screen = setup();
			typeText('abc');
			assert.deepEqual(screen.lines(), ['abc']);
		});
		it('Shows an empty row after deleting everything', () => {
			const screen = setup();
			redraw('', 'a');
			redraw('a', '');
			assert.deepEqual(screen.lines(), []);
		});
	});

	describe('long text', () => {
		it('Shows two rows without repeating the first one', () => {
			const screen = setup();
			typeText('abcdefghijklmnopqrstuvwx');
			assert.deepEqual(screen.lines(), ['abcdefghijklmnopqrst', 'uvwx']);
		});
		it('Shows three rows', () => {
			const screen = setup();
			typeText('a'.repeat(45));
			assert.deepEqual(screen.lines(), ['a'.repeat(20), 'a'.repeat(20), 'a'.repeat(5)]);
		});
		it('Shows one row when the text fills the row exactly', () => {
			const screen = setup();
			typeText('a'.repeat(20));
			assert.deepEqual(screen.lines(), ['a'.repeat(20)]);
		});
	});

	describe('backspace', () => {
		it('Goes back from row 2 to row 1', () => {
			const screen = setup();
			const text = typeText('a'.repeat(21));
			redraw(text, text.slice(0, -1));
			assert.deepEqual(screen.lines(), ['a'.repeat(20)]);
		});
		it('Goes back inside row 2', () => {
			const screen = setup();
			const text = typeText('a'.repeat(23));
			redraw(text, text.slice(0, -1));
			assert.deepEqual(screen.lines(), ['a'.repeat(20), 'aa']);
		});
		it('Deletes all the way back to an empty input', () => {
			const screen = setup();
			let text = typeText('a'.repeat(45));
			while (text.length > 0) {
				redraw(text, text.slice(0, -1));
				text = text.slice(0, -1);
			}
			assert.deepEqual(screen.lines(), []);
		});
	});

	describe('the question above the input', () => {
		it('Stays on screen when the text takes 3 rows', () => {
			const screen = setup();
			writeLine('Set string to path');
			typeText('a'.repeat(45));
			assert.deepEqual(screen.lines(), ['Set string to path', 'a'.repeat(20), 'a'.repeat(20), 'a'.repeat(5)]);
		});
		it('Stays on screen after deleting back to one row', () => {
			const screen = setup();
			writeLine('Set string to path');
			const text = typeText('a'.repeat(45));
			redraw(text, 'abc');
			assert.deepEqual(screen.lines(), ['Set string to path', 'abc']);
		});
	});

	describe('wide characters', () => {
		it('Fits 10 emoji in one row of 20 columns', () => {
			const screen = setup();
			typeText('😀'.repeat(10));
			assert.deepEqual(screen.lines(), ['😀'.repeat(10)]);
		});
		it('Moves the 11th emoji to the second row', () => {
			const screen = setup();
			typeText('😀'.repeat(11));
			assert.deepEqual(screen.lines(), ['😀'.repeat(10), '😀']);
		});
		it('Moves a wide character to the next row when one column is left', () => {
			const screen = setup();
			typeText('a'.repeat(19) + '😀');
			assert.deepEqual(screen.lines(), ['a'.repeat(19), '😀']);
		});
		it('Leaves no old rows after typing mixed text then deleting it', () => {
			const screen = setup();
			const text = typeText('a😀한b'.repeat(15));
			assert.equal(screen.lines().join(''), text);
			let remaining = text;
			while (remaining.length > 0) {
				const next = removeLastChar(remaining);
				redraw(remaining, next);
				remaining = next;
			}
			assert.deepEqual(screen.lines(), []);
		});
		it('Keeps an arabic letter and its diacritic in one column', () => {
			const screen = setup();
			typeText('بَ'.repeat(20));
			assert.deepEqual(screen.lines(), ['بَ'.repeat(20)]);
		});
	});

	describe('any text', () => {
		it('Shows every character while typing and leaves nothing after deleting', () => {
			const withoutSpaces = (text: string) => text.replaceAll(' ', '');

			for (const text of trickyStrings) {
				const screen = setup();
				let remaining = typeText(text);

				assert.equal(withoutSpaces(screen.lines().join('')), withoutSpaces(text), failedOn(text));

				while (remaining.length > 0) {
					const next = removeLastChar(remaining);
					redraw(remaining, next);
					remaining = next;
				}

				assert.deepEqual(screen.lines(), [], failedOn(text));
				terminal.restore();
			}
		});
	});

	describe('resize', () => {
		it('Redraws on one row after the terminal gets wider', () => {
			const screen = setup();
			const text = typeText('a'.repeat(25));
			terminal.resize(30);
			redraw(text, text);
			assert.deepEqual(screen.lines(), ['a'.repeat(25)]);
		});
		it('Redraws on more rows after the terminal gets narrower', () => {
			const screen = setup();
			const text = typeText('a'.repeat(25));
			terminal.resize(10);
			redraw(text, text);
			assert.deepEqual(screen.lines(), ['a'.repeat(10), 'a'.repeat(10), 'a'.repeat(5)]);
		});
		it('Keeps the question above the input', () => {
			const screen = setup();
			writeLine('Set string to path');
			const text = typeText('a'.repeat(25));
			terminal.resize(10);
			redraw(text, text);
			assert.deepEqual(screen.lines(), ['Set string to path', 'a'.repeat(10), 'a'.repeat(10), 'a'.repeat(5)]);
		});
		it('Keeps typing correctly with the new width', () => {
			const screen = setup();
			const text = typeText('a'.repeat(25));
			terminal.resize(30);
			redraw(text, text);
			redrawText(text, text + 'b', 30);
			assert.deepEqual(screen.lines(), ['a'.repeat(25) + 'b']);
		});
	});
});
