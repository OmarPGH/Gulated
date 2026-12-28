import { escapeKey, arrowKeys } from "../../constants";

export function splitKeys(chunk: string): string[] {
	const chars = Array.from(chunk);
	const keys = [];
	for (let i = 0; i < chars.length; i++) {
		const char = chars[i];
		if (char === escapeKey) {
			const nextChar = chars[i + 1];
			if (nextChar === '[') {
				const arrowKey = chars.slice(i, i + 3).join('');
				if (arrowKeys[arrowKey] && arrowKeys[arrowKey] !== 'up' && arrowKeys[arrowKey] !== 'down') {
					keys.push(arrowKey);
					i += 2;
					continue;
				}
			}
		}
		keys.push(char);
	}
	return keys;
}
