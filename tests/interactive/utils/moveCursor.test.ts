import { describe, it } from 'bun:test';
import assert from 'node:assert/strict';
import { moveCursor } from './index.ts';
import { trickyStrings, failedOn } from '../../trickyStrings.ts';

const emojis = ['😀', '🇪🇬', '👨‍👩‍👧', '👍🏽', '❤️', '1️⃣'];
const arabicLetters = ['مَ', 'دُّ'];

function moveTimes(before: string, after: string, direction: string, times: number) {
	let position = { before, after };

	for (let i = 0; i < times; i++) {
		position = moveCursor(position.before, position.after, direction);
	}

	return position;
}

describe('moveCursor', () => {
	describe('One step left', () => {
		it('Moves the letter before the cursor to after it', () => {
			assert.deepEqual(moveCursor('abc', 'de', 'left'), { before: 'ab', after: 'cde' });
		});

		it('Moves over a space or a tab', () => {
			assert.deepEqual(moveCursor('a ', 'b', 'left'), { before: 'a', after: ' b' });
			assert.deepEqual(moveCursor('a\t', 'b', 'left'), { before: 'a', after: '\tb' });
		});

		it('Moves over a whole emoji of any shape', () => {
			for (const emoji of emojis) {
				assert.deepEqual(moveCursor('a' + emoji, '', 'left'), { before: 'a', after: emoji });
			}
		});

		it('Moves an arabic letter together with all of its diacritics', () => {
			for (const letter of arabicLetters) {
				assert.deepEqual(moveCursor('أ' + letter, '', 'left'), { before: 'أ', after: letter });
			}
		});
	});

	describe('One step right', () => {
		it('Moves the letter after the cursor to before it', () => {
			assert.deepEqual(moveCursor('ab', 'cde', 'right'), { before: 'abc', after: 'de' });
		});

		it('Moves over a whole emoji of any shape', () => {
			for (const emoji of emojis) {
				assert.deepEqual(moveCursor('', emoji + 'a', 'right'), { before: emoji, after: 'a' });
			}
		});

		it('Moves an arabic letter together with all of its diacritics', () => {
			for (const letter of arabicLetters) {
				assert.deepEqual(moveCursor('', letter + 'ر', 'right'), { before: letter, after: 'ر' });
			}
		});
	});

	describe('Several steps', () => {
		it('Moves one letter for every step in both directions', () => {
			assert.deepEqual(moveTimes('abcd', '', 'left', 3), { before: 'a', after: 'bcd' });
			assert.deepEqual(moveTimes('', 'abcd', 'right', 3), { before: 'abc', after: 'd' });
		});

		it('Comes back to the same place after going left then right', () => {
			const movedLeft = moveCursor('ab', 'cd', 'left');

			const movedBack = moveCursor(movedLeft.before, movedLeft.after, 'right');

			assert.deepEqual(movedBack, { before: 'ab', after: 'cd' });
		});

		it('Keeps every character of a mixed text while crossing all of it', () => {
			for (const text of trickyStrings) {
				const atStart = moveTimes(text, '', 'left', text.length);
				const atEnd = moveTimes(atStart.before, atStart.after, 'right', text.length);

				assert.deepEqual(atStart, { before: '', after: text }, failedOn(text));
				assert.deepEqual(atEnd, { before: text, after: '' }, failedOn(text));
			}
		});
	});

	describe('Nothing to move', () => {
		it('Changes nothing at the edges of the text', () => {
			assert.deepEqual(moveCursor('', 'abc', 'left'), { before: '', after: 'abc' });
			assert.deepEqual(moveCursor('abc', '', 'right'), { before: 'abc', after: '' });
			assert.deepEqual(moveCursor('', '', 'left'), { before: '', after: '' });
		});
	});
});
