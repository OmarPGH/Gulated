import { signals, enterKeys, backspaceKeys, clearLineKey, tabKey, controlCharPattern, escapeKey, inputStatus, arrowKeys } from '../../constants/index.ts';
import { splitChars } from '../charWidth.ts';
import { splitKeys } from './splitKeys.ts';
import { removeLastChar } from './removeLastChar.ts';
import { moveCursor } from './moveCursor.ts';

type ApplyKeysResult = {
	text: string,
	cursor: number,
	status?: (typeof inputStatus)[keyof typeof inputStatus],
};

export function applyKeys(text: string, chunk: string, cursor = splitChars(text).length): ApplyKeysResult {
	const chars = splitChars(text);
	let before = chars.slice(0, cursor).join('');
	let after = chars.slice(cursor).join('');

	const result = () => ({ text: before + after, cursor: splitChars(before).length });

	for (const inputKey of splitKeys(chunk)) {
		if (signals[inputKey] === 'SIGINT') {
			return { ...result(), status: inputStatus.cancelled };
		}

		if (inputKey === escapeKey) {
			break;
		}

		if (enterKeys.includes(inputKey)) {
			return { ...result(), status: inputStatus.done };
		}

		if (inputKey in arrowKeys) {
			({ before, after } = moveCursor(before, after, arrowKeys[inputKey]!));
		} else if (backspaceKeys.includes(inputKey)) {
			before = removeLastChar(before);
		} else if (inputKey === clearLineKey) {
			before = '';
			after = '';
		} else if (inputKey === tabKey || !controlCharPattern.test(inputKey)) {
			before += inputKey;
		}
	}

	return result();
}
