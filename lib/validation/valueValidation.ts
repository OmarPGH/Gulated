export function validateValueType(name, expected, found) {
	if (found !== expected) {
		throw new Error(`The data type that inputted to '${name}' is wrong\nExpected: ${expected}\nFound: ${found}`);
	}
}
