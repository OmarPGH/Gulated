import { signals, escapeKey } from '../../constants/index.ts';
import { splitKeys, listenToStdin } from '../index.ts';

export function readSingleKey<T>(getAnswer: (key: string) => T | undefined): Promise<T> {
	return listenToStdin<T>((chunk, finish) => {
		for (const inputKey of splitKeys(chunk)) {
			if (signals[inputKey] === 'SIGINT') {
				process.exit(130);
			}

			if (inputKey === escapeKey) {
				break;
			}

			const answer = getAnswer(inputKey.toLowerCase());

			if (answer !== undefined) {
				finish(answer);
				return;
			}
		}
	});
}
