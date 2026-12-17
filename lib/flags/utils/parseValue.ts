import { dataTypes } from '../constants.ts';

export function parseValue(token: string, expected: string) {
	if (typeof token !== 'string') return { type: undefined };
	if (expected === dataTypes.string) return { type: dataTypes.string, parsed: token };
	token = token.trim();
	if (token !== "" && !Number.isNaN(Number(token))) return { type: dataTypes.number, parsed: Number(token) };
	return { type: dataTypes.string, parsed: token };
}
