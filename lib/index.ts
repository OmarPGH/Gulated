import { addFlag, getFlags } from './flags/index.ts';
import type { Options, DataType } from './flags/types.ts';
import { askMissingFlags } from './interactive/index.ts';
import type { Settings, Messages } from './types.ts';
import { applyDefaults } from './utils/index.ts';

export const input = {
	options: {} as Options,
	add(option: string, dataType: DataType, defaultVal?: unknown) {
		addFlag(this.options, option, dataType, defaultVal);
		return this;
	},
	settings: {} as Settings,
	addSettings(settings: Settings = {}) {
		this.settings = { ...this.settings, ...settings };
		return this;
	},
	askMissingMessagesList: {},
	askMissingMessages(messages: Messages) {
		this.askMissingMessagesList = { ...this.askMissingMessagesList, ...messages };
		return this;
	},
	async get(argv?: string[]) {
		let flags = getFlags(this.options, argv);
		const settings = this.settings;
		Object.keys(this.askMissingMessagesList).forEach((message) => {
			if (!this.options[message]) throw new Error(`Option ${message} does not exist`);
		});
		if (settings.askMissing === true || (Array.isArray(settings.askMissing) && settings.askMissing.length > 0)) {
			await askMissingFlags(this.options, flags, this.askMissingMessagesList, settings.askMissing);
		}
		applyDefaults(flags, this.options);
		return flags;
	},
};
