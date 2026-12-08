import { error } from '@sveltejs/kit';
import { env } from '$env/dynamic/public';

export async function load({ params, fetch }) {
	const { token } = params;

	if (!token) {
		error(400, 'Missing DPP token');
	}

	// Replace with your actual env var name & endpoint path from api_dpp.js
	const baseUrl = env.PUBLIC_API_URL ;
	const res = await fetch(`${baseUrl}/dpp/public/${encodeURIComponent(token)}`, {
		headers: {
			Accept: 'application/json'
		}
	});

	if (res.status === 404) {
		error(404, 'Digital Product Passport not found or not published');
	}

	if (!res.ok) {
		error(res.status, 'Failed to load Digital Product Passport');
	}

	const payload = await res.json();
	const product = payload?.data ?? payload;

	return {
		product
	};
}