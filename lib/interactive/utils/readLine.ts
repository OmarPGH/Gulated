import { signals, enterKeys, backspaceKey, escapeKey } from '../constants.ts';
import { write, rewriteLine } from './index.ts';

// Match complete CSI/SS3 keys, Alt keys, or plain text within a single chunk.
// Never carry a bare Escape or Alt prefix into the next chunk.
const inputKeys = /\x1b(?:\[[0-?]*[ -/]*[@-~]|O[@-~]|[^\x00-\x1f\x7f])?|[^\x03\r\n\x1b\x7f]+|[\s\S]/gu;

export async function readLine(): Promise<string> {
	process.stdin.setRawMode(true);
	process.stdin.resume();

	let onData: ((key: Buffer) => void) | undefined;
	let text = '';

	try {
		return await new Promise<string>((resolve) => {
			onData = (key: Buffer) => {
				const previousText = text;
				for (const [inputKey] of key.toString().matchAll(inputKeys)) {
					if (signals[inputKey as keyof typeof signals] === 'SIGINT') {
						process.exit(130);
					}

					if (enterKeys.includes(inputKey)) {
						if (text !== previousText) rewriteLine(text);
						write('\n');
						resolve(text);
						return;
					}

					if (inputKey === backspaceKey) {
						text = text.slice(0, -1);
					} else if (!inputKey.startsWith(escapeKey)) {
						text += inputKey;
					}
				}

				rewriteLine(text);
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
