import { request, encodeQuery } from '$lib/client.js';

/**
 * Helper to resolve the base API URL and auth token for multipart/form-data uploads
 * without forcing `Content-Type: application/json`.
 */
async function uploadMultipart(path, formData) {
	const baseUrl = import.meta.env.VITE_API_URL || '';
	const token =
		typeof window !== 'undefined'
			? localStorage.getItem('access_token') ||
				localStorage.getItem('token') ||
				sessionStorage.getItem('access_token')
			: null;

	const headers = {};
	if (token) {
		headers['Authorization'] = `Bearer ${token}`;
	}

	const res = await fetch(`${baseUrl}${path}`, {
		method: 'POST',
		headers,
		body: formData,
		credentials: 'include'
	});

	let data = null;
	try {
		data = await res.json();
	} catch {
		data = null;
	}

	if (!res.ok) {
		const message =
			data?.message ||
			data?.error ||
			`Upload failed (${res.status})`;
		throw new Error(message);
	}

	return data;
}

export const sourcesApi = {
	getSourcesSummary() {
		return request('/sources/summary', { method: 'GET' });
	},

	listSources(params = {}) {
		const qs = encodeQuery(params);
		return request(`/sources${qs ? `?${qs}` : ''}`, { method: 'GET' });
	},

	createSource(payload) {
		return request('/sources', {
			method: 'POST',
			body: JSON.stringify(payload)
		});
	},

	getSourceDetail(sourceId) {
		return request(`/sources/${sourceId}`, { method: 'GET' });
	},

	updateSource(sourceId, payload) {
		return request(`/sources/${sourceId}`, {
			method: 'PATCH',
			body: JSON.stringify(payload)
		});
	},

	deleteSource(sourceId) {
		return request(`/sources/${sourceId}`, { method: 'DELETE' });
	},

	syncSource(sourceId) {
		return request(`/sources/${sourceId}/sync`, { method: 'POST' });
	},

	uploadSourceFile({ file, data_domain, source_name, source_id }) {
		const formData = new FormData();
		formData.append('file', file);
		formData.append('data_domain', data_domain);
		if (source_name) formData.append('source_name', source_name);
		if (source_id) formData.append('source_id', String(source_id));
		return uploadMultipart('/sources/upload', formData);
	},

	listIngestionJobs(params = {}) {
		const qs = encodeQuery(params);
		return request(`/sources/jobs${qs ? `?${qs}` : ''}`, { method: 'GET' });
	}
};