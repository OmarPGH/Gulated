import { signals, enterKeys, backspaceKey, escapeKey } from '../constants.ts';
import { write, rewriteLine } from './index.ts';

// Match a whole terminal escape sequence or one ordinary code point.
const inputTokens = /\x1b(?:\[[0-?]*[ -/]*[@-~]|O[@-~])?|[^]/gu;
const incompleteEscape = /^(?:\x1b\[[0-?]*[ -/]*|\x1bO|\x1b)$/;

export async function readLine(): Promise<string> {
	process.stdin.setRawMode(true);
	process.stdin.resume();

	let onData: ((key: Buffer) => void) | undefined;
	const characters: string[] = [];
	const decoder = new TextDecoder();
	let pendingEscape = '';
	let submitted = false;

	try {
		return await new Promise<string>((resolve) => {
			onData = (key: Buffer) => {
				if (submitted) return;
				let input = pendingEscape + decoder.decode(key, { stream: true });
				pendingEscape = '';

				const lastEscape = input.lastIndexOf(escapeKey);
				if (lastEscape !== -1 && incompleteEscape.test(input.slice(lastEscape))) {
					pendingEscape = input.slice(lastEscape);
					input = input.slice(0, lastEscape);
				}

				let changed = false;
				for (const [inputKey] of input.matchAll(inputTokens)) {
					if (signals[inputKey as keyof typeof signals] === 'SIGINT') {
						process.exit(130);
					}

					if (enterKeys.includes(inputKey)) {
						submitted = true;
						const text = characters.join('');
						if (changed) rewriteLine(text);
						write('\n');
						resolve(text);
						return;
					}

					if (inputKey.startsWith(escapeKey)) continue;
					if (inputKey === backspaceKey) characters.pop();
					else characters.push(inputKey);
					changed = true;
				}

				if (changed) rewriteLine(characters.join(''));
			};

			process.stdin.on('data', onData);
		});
	} finally {
		if (onData) {
			process.stdin.off('data', onData);
		}
		process.stdin.setRawMode(false);
		process.stdin.pause();
	}
}
