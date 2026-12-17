import { signals } from '../constants.ts';
import { listenToStdin } from './listenToStdin.ts';

export function readSingleKey(): Promise<string> {
	return listenToStdin<string>((chunk, finish) => {
		const inputKey = chunk.toLowerCase();

		if (signals[inputKey] === 'SIGINT') {
			process.exit(130);
		}

		finish(inputKey);
	});
}
