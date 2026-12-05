export function validateValueType(name: string, expected: string, found: string | undefined) {
	if (found !== expected) {
		throw new Error(`The data type that inputted to '${name}' is wrong\nExpected: ${expected}\nFound: ${found}`);
	}
}
