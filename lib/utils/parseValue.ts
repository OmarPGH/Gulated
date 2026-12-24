import { dataTypes } from '../constants.ts';

export function parseValue(token: string, expected: string) {
	if (typeof token !== 'string') return {};
	if (expected === dataTypes.string) return { type: dataTypes.string, parsed: token };
	if (token.trim() === '') return {};
	if (expected === dataTypes.number && !Number.isNaN(Number(token))) return { type: dataTypes.number, parsed: Number(token) };
	return { type: dataTypes.string, parsed: token };
}
