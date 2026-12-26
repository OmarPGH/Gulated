export { dataTypes } from '../../constants.ts';

export const booleanAnswers: Record<string, boolean> = {
	y: true,
	t: true,
	n: false,
	f: false,
};

export const booleanQuestion = (name: string) => `Set true (y/t) or false (n/f) value to ${name}`;
export const stringQuestion = (name: string) => `Set a string value to ${name}`;
export const numberQuestion = (name: string) => `Set a number value to ${name}`;