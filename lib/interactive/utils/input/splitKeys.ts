import { arrowKeys } from '../../constants/index.ts';

export function splitKeys(chunk: string): string[] {
	const chars = Array.from(chunk);
	const keys: string[] = [];

	for (let i = 0; i < chars.length; i++) {
		const sequence = chars.slice(i, i + 3).join('');

		if (sequence in arrowKeys) {
			keys.push(sequence);
			i += 2;
		} else {
			keys.push(chars[i]!);
		}
	}

	return keys;
}
