import { addFlag, getFlags } from './flags/index.ts';
import type { Options, DataType } from './flags/types.ts';
import { fillMissing } from './interactive/index.ts';
import type { Settings } from './types.ts';

export const input = {
	options: {} as Options,
	settings: {} as Settings,
	addSettings(settings: Settings = {}) {
		this.settings = settings;
		return this;
	},
	add(option: string, dataType: DataType, defaultVal?: unknown) {
		addFlag(this.options, option, dataType, defaultVal);
		return this;
	},
	async get(argv?: string[]) {
		let flags = getFlags(this.options, argv);
		const settings = this.settings;
		if (settings.askMissing) await fillMissing(this.options, flags);
		return flags;
	},
};
