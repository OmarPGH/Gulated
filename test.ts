import { input } from './lib/index.ts';

input
	.addSettings({ askMissing: ['path'] })
	.askMissingMessages({
		saveFile: 'Do you want to save the file?',
		depth: 'Please specify the depth:',
		path: 'Please specify the path:',
	})
	.add('-s, -f, --save-file, --save', 'boolean')
	.add('-l, --lock', 'boolean')
	.add('-d,--depth', 'number', 5)
	.add('-p, --path', 'string')
	.add('-o, --output', 'string');

console.log(input);
console.log(await input.get())
