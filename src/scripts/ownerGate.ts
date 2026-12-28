// # ponytail: client-side owner UI gate for static Astro; replace with server-side session auth when adding a backend/DB.

const OWNER_KEY = 'awinphz-owner-mode';

export function isLocalHost(hostname: string): boolean {
	return hostname === 'localhost' || hostname === '127.0.0.1';
}

export function isOwnerSession(hostname: string, storedFlag: string | null): boolean {
	return isLocalHost(hostname) || storedFlag === '1';
}

export function verifyOwnerPasscode(input: string, expected: string): boolean {
	if (!expected) return false;
	return input.trim() === expected;
}

export function getOwnerState(): boolean {
	try {
		return isOwnerSession(window.location.hostname, sessionStorage.getItem(OWNER_KEY));
	} catch {
		return isLocalHost(window.location.hostname);
	}
}

export function setOwnerState(enabled: boolean): void {
	try {
		if (enabled) sessionStorage.setItem(OWNER_KEY, '1');
		else sessionStorage.removeItem(OWNER_KEY);
	} catch {}
}
