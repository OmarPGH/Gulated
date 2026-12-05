import { addFlag, getFlags } from './flags/index.ts';
import type { Options } from './flags/types.ts';

export const input = {
	options: {} as Options,
	add(option: string, dataType: string, defaultVal?: unknown) {
		addFlag(this.options, option, dataType, defaultVal);
		return this;
	},
	get(argv?: string[]) {
		return getFlags(this.options, argv);
	},
};
