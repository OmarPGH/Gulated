export function press(keys: string) {
	process.stdin.emit('data', Buffer.from(keys));
}

export function mockRawMode() {
	const original = process.stdin.setRawMode;
	const modes: boolean[] = [];

	process.stdin.setRawMode = (mode) => {
		modes.push(mode);
		return process.stdin;
	};

	return {
		modes,
		restore() {
			process.stdin.setRawMode = original;
		},
	};
}
