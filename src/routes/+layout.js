import { browser, building } from '$app/environment';
import { redirect } from '@sveltejs/kit';

export function load({ url }) {
	if (browser && !building) {
		const accessToken = localStorage.getItem('access_token');

		if (accessToken && url.pathname === '/login') {
			throw redirect(307, '/dashboard');
		}
	}
}
