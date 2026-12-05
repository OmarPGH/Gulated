import { dataTypes as DTs } from '../constants.ts';

export function parseValue(token: string, expected: string) {
	if (typeof token !== 'string') return { type: undefined };
	if (expected === DTs.string) return { type: DTs.string, parsed: token };
	token = token.trim();
	if (token !== "" && !Number.isNaN(Number(token))) return { type: DTs.number, parsed: Number(token) };
	return { type: DTs.string, parsed: token };
}
