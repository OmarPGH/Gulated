export const signals: Record<string, string> = {
	'\u0003': 'SIGINT',
}

export const inputStatus = {
	done: 'done',
	cancelled: 'cancelled',
} as const;

export const enterKeys = ['\r', '\n'];
export const backspaceKeys = ['\x7f', '\b'];
export const clearLineKey = '\x15';
export const tabKey = '\t';
export const controlCharPattern = /^\p{Cc}$/u;
export const escapeKey = '\x1b';
export const arrowKeys: Record<string, string> = {
	'\x1b[A': 'up',
	'\x1b[B': 'down',
	'\x1b[C': 'right',
	'\x1b[D': 'left',
};
