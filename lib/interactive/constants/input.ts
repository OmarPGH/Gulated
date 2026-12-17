export const signals: Record<string, string> = {
	'\u0003': 'SIGINT',
}

export const inputStatus = {
	done: 'done',
	cancelled: 'cancelled',
} as const;

export const enterKeys = ['\r', '\n'];
export const backspaceKey = '\x7f';
export const escapeKey = '\x1b';
