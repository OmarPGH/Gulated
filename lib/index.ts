import { addFlag, getFlags } from './flags/index.ts';
import type { Options, DataType } from './flags/types.ts';
import { prompt } from './interactive/index.ts';

export const input = {
	options: {} as Options,
	add(option: string, dataType: DataType, defaultVal?: unknown) {
		addFlag(this.options, option, dataType, defaultVal);
		return this;
	},
	async get(argv?: string[]) {
		let flags = getFlags(this.options, argv);
		await prompt(this.options, flags);
		return flags;
	},
};
