import { browser, building } from '$app/environment';
import { redirect } from '@sveltejs/kit';
import { resolve } from '$app/paths';

export function load({ url }) {
    if (browser && !building) {
        const accessToken = localStorage.getItem('access_token');

        if (accessToken && url.pathname === resolve('/')) {
            throw redirect(307, resolve('/dashboard'));
        }
    }
}