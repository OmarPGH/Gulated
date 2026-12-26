import { Input } from './lib/index.ts';

const input = new Input();

input
	.addSettings({ askMissing: ['path', 'depth', 'saveFile'] })
	.askMissingMessages({
		saveFile: 'Do you want to save the file?',
		depth: 'Please specify the depth:',
		path: 'Please specify the path:',
	})
	.add('-s, -f, --save-file, --save', 'boolean', true)
	.add('-l, --lock', 'boolean')
	.add('-d,--depth', 'number', 6)
	.add('-p, --path', 'string')
	.add('-o, --output', 'string');

console.log(input);
console.log(await input.get())
