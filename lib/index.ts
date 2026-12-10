import { addFlag, getFlags } from './flags/index.ts';
import type { Options, DataType } from './flags/types.ts';
import { fillMissing } from './interactive/index.ts';

export const input = {
	options: {} as Options,
	settings: {} as Record<string, unknown>,
	addSettings(settings: Record<string, unknown> = {}) {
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
