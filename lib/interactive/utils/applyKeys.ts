import { signals, enterKeys, backspaceKey, escapeKey } from '../constants.ts';
import { splitKeys } from './splitKeys.ts';
import { removeLastChar } from './removeLastChar.ts';

export function applyKeys(text: string, chunk: string) {
	for (const inputKey of splitKeys(chunk)) {
		if (signals[inputKey] === 'SIGINT') {
			return { text, done: false, cancelled: true };
		}

		if (inputKey === escapeKey) {
			break;
		}

		if (enterKeys.includes(inputKey)) {
			return { text, done: true, cancelled: false };
		}

		if (inputKey === backspaceKey) {
			text = removeLastChar(text);
		} else {
			text += inputKey;
		}
	}

	return { text, done: false, cancelled: false };
}
