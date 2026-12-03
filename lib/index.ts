import { addFlag, getFlags } from './flags/index.ts';

export const input = {
	options: {},
	add(option: string, dataType: string, defaultVal) {
		addFlag(this.options, option, dataType, defaultVal);
		return this;
	},
	get(argv) {
		return getFlags(this.options, argv);
	},
};
