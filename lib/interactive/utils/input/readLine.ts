import { inputStatus } from '../../constants/index.ts';
import { write, toScreenText, redrawText, getColumns, textUpToCursor, placeCursor, applyKeys, listenToStdin, splitChars } from '../index.ts';

export async function readLine(defaultVal: unknown): Promise<string> {
	let text = String(defaultVal ?? '');
	let cursor = splitChars(text).length;
	write(toScreenText(text));
	
	let drawnColumns = getColumns();
	const redraw = (previousText: string) => {
		redrawText(previousText, text, drawnColumns);
		drawnColumns = getColumns();
	};
	
	const onResize = () => {
		redraw(textUpToCursor(text, cursor));
		placeCursor(text, cursor, drawnColumns);
	};
	process.stdout.on('resize', onResize);

	try {
		return await listenToStdin<string>((chunk, finish) => {
			const result = applyKeys(text, chunk, cursor);
			const previousText = textUpToCursor(text, cursor);

			text = result.text;
			cursor = result.cursor;
			redraw(previousText);

			if (result.status === inputStatus.cancelled) {
				write('\n');
				process.exit(130);
			}

			if (result.status === inputStatus.done) {
				write('\n');
				finish(text);
				return;
			}

			placeCursor(text, cursor, drawnColumns);
		});
	} finally {
		process.stdout.off('resize', onResize);
	}
}
