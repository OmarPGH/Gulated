import { inputStatus } from '../../constants/index.ts';
import { write, rewriteLine, getColumns, applyKeys, listenToStdin } from '../index.ts';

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
			const result = applyKeys(text, chunk);

			if (result.status === inputStatus.cancelled) {
				process.exit(130);
			}

			const previousText = text;
			text = result.text;
			redraw(previousText);

			if (result.status === inputStatus.done) {
				write('\n');
				finish(text);
			}
		});
	} finally {
		process.stdout.off('resize', onResize);
	}
}
