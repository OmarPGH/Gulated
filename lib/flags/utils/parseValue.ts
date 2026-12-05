import { dataTypes as DTs } from '../constants.ts';

export function parseValue(string: string, expected: string) {
	if (typeof string !== 'string') return { type: undefined };
	if (expected === DTs.string) return { type: DTs.string, parsed: string };
	string = string.trim();
	if (string !== "" && !Number.isNaN(Number(string))) return { type: DTs.number, parsed: Number(string) };
	return { type: DTs.string, parsed: string };
}
