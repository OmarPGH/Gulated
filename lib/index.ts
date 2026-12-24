import { addFlag, getFlags } from './flags/index.ts';
import type { Options, DataType } from './flags/types.ts';
import { askMissingFlags } from './interactive/index.ts';
import type { Settings, Messages } from './types.ts';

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
		const askNames = Array.isArray(settings.askMissing) ? settings.askMissing : [];
		[...Object.keys(this.askMissingMessagesList), ...askNames].forEach((name) => {
			if (!this.options[name]) throw new Error(`Option ${name} does not exist`);
		});
		if (settings.askMissing === true || (Array.isArray(settings.askMissing) && settings.askMissing.length > 0)) {
			await askMissingFlags(this.options, flags, this.askMissingMessagesList, settings.askMissing);
		}
		return flags;
	},
};
