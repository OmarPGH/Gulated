import { signals, enterKeys, backspaceKey, escapeKey } from '../constants.ts';
import { splitKeys } from './splitKeys.ts';
import { removeLastChar } from './removeLastChar.ts';

type ApplyKeysResult = {
	text: string,
	status: 'typing' | 'done' | 'cancelled',
};

export function applyKeys(text: string, chunk: string): ApplyKeysResult {
	for (const inputKey of splitKeys(chunk)) {
		if (signals[inputKey] === 'SIGINT') {
			return { text, status: 'cancelled' };
		}

		if (inputKey === escapeKey) {
			break;
		}

		if (enterKeys.includes(inputKey)) {
			return { text, status: 'done' };
		}

		if (inputKey === backspaceKey) {
			text = removeLastChar(text);
		} else {
			text += inputKey;
		}
	}

	return { text, status: 'typing' };
}
