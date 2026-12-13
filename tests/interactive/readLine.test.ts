import assert from 'node:assert/strict';
import { describe, it, spyOn } from 'bun:test';
import { rewriteLineCode } from '../../lib/interactive/constants.ts';
import { readLine } from '../../lib/interactive/utils/readLine.ts';

async function readChunks(...chunks: string[]) {
	const stdin = process.stdin;
	const previousRawMode = stdin.setRawMode;
	stdin.setRawMode = () => stdin;
	const output = spyOn(process.stdout, 'write').mockImplementation(() => true);

	try {
		const answer = readLine();
		for (const chunk of chunks) {
			stdin.emit('data', Buffer.from(chunk));
		}
		// Let an Enter already in a chunk settle before sending the fallback.
		await Promise.resolve();
		stdin.emit('data', Buffer.from('\r'));
		return { text: await answer, output: output.mock.calls.map(([chunk]) => String(chunk)).join('') };
	} finally {
		stdin.setRawMode = previousRawMode;
		output.mockRestore();
	}
}

describe('readLine key batches', () => {
	const cases: [string, string[], string][] = [
		['one Backspace', ['abc', '\x7f'], 'ab'],
		['batched Backspaces', ['hello', '\x7f\x7f\x7f'], 'he'],
		['more Backspaces than characters', ['a', '\x7f\x7f'], ''],
		['mixed text and Backspace', ['abc\x7fd'], 'abd'],
		['an arrow key beside text and Backspace', ['abc\x1b[A\x7fd'], 'abd'],
		['Enter after text in the same chunk', ['ab\r', 'c'], 'ab'],
		['Alt+B', ['a', '\x1bb'], 'a'],
		['standalone Escape before literal bracket text', ['\x1b', '[hi'], '[hi'],
		['Alt+O before ordinary text', ['\x1bO', 'k'], 'k'],
		['Alt+[ before ordinary digits', ['\x1b[', '12'], '12'],
		['an SS3 arrow beside ordinary text', ['a\x1bOBb'], 'ab'],
	];

	it('shows the final text before a batched Enter writes a newline', async () => {
		const result = await readChunks('abc\x7fd\r');
		assert.equal(result.output, rewriteLineCode + 'abd\n');
	});

	for (const [label, chunks, expected] of cases) {
		it(`handles ${label}`, async () => {
			assert.equal((await readChunks(...chunks)).text, expected);
		});
	}
});
