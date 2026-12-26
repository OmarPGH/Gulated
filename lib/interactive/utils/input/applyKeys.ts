import { signals, enterKeys, backspaceKeys, clearLineKey, tabKey, controlCharPattern, escapeKey, inputStatus } from '../../constants/index.ts';
import { splitKeys } from './splitKeys.ts';
import { removeLastChar } from './removeLastChar.ts';

type ApplyKeysResult = {
	text: string,
	status?: (typeof inputStatus)[keyof typeof inputStatus],
};

export function applyKeys(text: string, chunk: string): ApplyKeysResult {
	for (const inputKey of splitKeys(chunk)) {
		if (signals[inputKey] === 'SIGINT') {
			return { text, status: inputStatus.cancelled };
		}

		if (inputKey === escapeKey) {
			break;
		}

		if (enterKeys.includes(inputKey)) {
			return { text, status: inputStatus.done };
		}

		if (backspaceKeys.includes(inputKey)) {
			text = removeLastChar(text);
		} else if (inputKey === clearLineKey) {
			text = '';
		} else if (inputKey === tabKey || !controlCharPattern.test(inputKey)) {
			text += inputKey;
		}
	}

	return { text };
}
