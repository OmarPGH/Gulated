import { signals, enterKeys, backspaceKey, escapeKey } from '../constants.ts';
import { write, rewriteLine, getColumns, removeLastChar, splitKeys, listenToStdin } from './index.ts';

export async function readLine(): Promise<string> {
	let text = '';
	let drawnColumns = getColumns();

	const redraw = (previousText: string) => {
		rewriteLine(previousText, text, drawnColumns);
		drawnColumns = getColumns();
	};

	const onResize = () => redraw(text);
	process.stdout.on('resize', onResize);

	try {
		return await listenToStdin<string>((chunk, finish) => {
			const previousText = text;

			for (const inputKey of splitKeys(chunk)) {
				if (signals[inputKey] === 'SIGINT') {
					process.exit(130);
				}

				if (inputKey === escapeKey) {
					break;
				}

				if (enterKeys.includes(inputKey)) {
					redraw(previousText);
					write('\n');
					finish(text);
					return;
				}

				if (inputKey === backspaceKey) {
					text = removeLastChar(text);
				} else {
					text += inputKey;
				}
			}

			redraw(previousText);
		});
	} finally {
		process.stdout.off('resize', onResize);
	}
}
