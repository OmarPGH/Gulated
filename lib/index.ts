import { parseValue, parseFlags, getOptionName, splitCombinedFlags, applyDefaults, canBeFlagValue } from './utils/index.ts';
import { validateOption, validateDataType, validateFlag, validateValueType } from './validation/index.ts';
import { dataTypes as DTs } from './constants.ts';

export const input = {
	options: {},
	add(option: string, dataType: string, defaultVal) {
		if (typeof option !== 'string') throw new Error("Your option isn't a string");
		const parsed = parseFlags(option);
		validateOption(parsed, this.options);
		validateDataType(dataType, defaultVal);
		const { longFlags, shortFlags } = parsed;
		this.options[getOptionName(longFlags, shortFlags)] = {
			longFlags,
			shortFlags,
			dataType,
			defaultVal,
		};
		return this;
	},
	get(argv = process.argv.slice(2)) {
		const options = this.options;
		const args = {};
		const separatedArgs = splitCombinedFlags(argv);

		let i = 0;
		while (i < separatedArgs.length) {
			const currentArg = separatedArgs[i];
			const nextArg = separatedArgs[i + 1];
			const name = validateFlag(currentArg, options);
			const option = options[name];

			if (Object.hasOwn(args, name)) throw new Error(`'${name}' was inputted more than once`);

			if (option.dataType === DTs.boolean) {
				args[name] = true;
				i++;
				continue;
			}

			if (!canBeFlagValue(nextArg, option)) {
				if (option.defaultVal === undefined) throw new Error(`No data has been inputted to ${name}`);
				args[name] = option.defaultVal;
				i++;
				continue;
			}

			const parsedNextArg = parseValue(nextArg, option.dataType);
			validateValueType(name, option.dataType, parsedNextArg.type);
			args[name] = parsedNextArg.parsed;
			i += 2;
		}

		applyDefaults(args, options);
		return args;
	},
};
