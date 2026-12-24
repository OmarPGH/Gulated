import { signals, escapeKey, enterKeys } from '../../constants/index.ts';
import { splitKeys, listenToStdin, writeLine } from '../index.ts';

export async function readChoice(getAnswer: (key: string) => boolean | undefined, defaultVal?: boolean): Promise<{ answer: boolean; isDefault?: boolean }> {
	return await listenToStdin((chunk, finish) => {
		for (const inputKey of splitKeys(chunk)) {
			if (signals[inputKey] === 'SIGINT') process.exit(130);
			if (inputKey === escapeKey) break;
			if (enterKeys.includes(inputKey)) {
				if (typeof defaultVal !== 'undefined') {
					finish({ answer: defaultVal, isDefault: true });
					return;
				}
			}

			const answer = getAnswer(inputKey.toLowerCase());

			if (answer !== undefined) {
				finish({ answer: answer });
				return;
			}
		}
	});
}
