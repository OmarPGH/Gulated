import { signals, enterKeys, backspaceKey, escapeKey } from '../constants.ts';
import { write, rewriteLine } from './index.ts';

export async function readLine(): Promise<string> {
	process.stdin.setRawMode(true);
	process.stdin.resume();

	let onData: ((key: Buffer) => void) | undefined;
	let text = '';

	try {
		return await new Promise<string>((resolve) => {
			onData = (key: Buffer) => {
				const inputKey = key.toString();

				if (signals[inputKey] === 'SIGINT') {
					process.exit(130);
				}

				if (enterKeys.includes(inputKey)) {
					write('\n');
					resolve(text);
					return;
				}

				if (inputKey === backspaceKey) {
					text = text.slice(0, -1);
				} else if (!inputKey.startsWith(escapeKey)) {
					text += inputKey;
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
