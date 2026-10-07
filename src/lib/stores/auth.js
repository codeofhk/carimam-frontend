import { writable } from 'svelte/store';
import {browser} from '$app/environment';

export const user = writable(null);
export const isAuthenticated = writable(browser ? !!localStorage.getItem('access_token'): false);

export function setAuth(token, refreshToken) {
    if (!browser) return;

    localStorage.setItem('access_token', token);
    if (refreshToken) localStorage.setItem('refresh_token', refreshToken);
    // console.log(token);
    isAuthenticated.set(true);
}

export function clearAuth() {
    if (!browser) return;

    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    user.set(null);
    isAuthenticated.set(false);
}