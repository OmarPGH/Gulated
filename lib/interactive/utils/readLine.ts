import { signals, enterKeys, backspaceKey, escapeKey } from '../constants.ts';
import { write, rewriteLine, getColumns, removeLastChar, splitKeys } from './index.ts';

export async function readLine(): Promise<string> {
	process.stdin.setRawMode(true);
	process.stdin.resume();

	let onData: ((key: Buffer) => void) | undefined;
	let onResize: (() => void) | undefined;
	let text = '';
	let drawnColumns = getColumns();

	const redraw = (previousText: string) => {
		rewriteLine(previousText, text, drawnColumns);
		drawnColumns = getColumns();
	};

	try {
		return await new Promise<string>((resolve) => {
			onResize = () => redraw(text);

			onData = (data: Buffer) => {
				const previousText = text;

				for (const inputKey of splitKeys(data.toString())) {
					if (signals[inputKey] === 'SIGINT') {
						process.exit(130);
					}

					if (inputKey === escapeKey) {
						break;
					}

					if (enterKeys.includes(inputKey)) {
						redraw(previousText);
						write('\n');
						resolve(text);
						return;
					}

					if (inputKey === backspaceKey) {
						text = removeLastChar(text);
					} else {
						text += inputKey;
					}
				}

				redraw(previousText);
			};

			process.stdout.on('resize', onResize);
			process.stdin.on('data', onData);
		});
	} finally {
		if (onResize) {
			process.stdout.off('resize', onResize);
		}
		if (onData) {
			process.stdin.off('data', onData);
		}
		process.stdin.setRawMode(false);
		process.stdin.pause();
	}
}
