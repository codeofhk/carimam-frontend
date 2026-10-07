import { browser } from '$app/environment';
import { redirect } from '@sveltejs/kit';

export function load({ url }) {
    // We can only check localStorage in the browser
    if (browser) {
        const accessToken = localStorage.getItem('access_token');
        
        // If logged in and trying to access the root/login page, redirect to dashboard
        if (accessToken && url.pathname === '/') {
            throw redirect(307, '/dashboard');
        }
    }
}