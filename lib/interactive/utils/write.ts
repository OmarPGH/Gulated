import { rewriteLineCode } from '../constants.ts';

export function write(text: string) {
	process.stdout.write(text);
}

export function writeLine(text: string) {
	write(text + '\n');
}

export function rewriteLine(text: string) {
	write(rewriteLineCode + text);
}
