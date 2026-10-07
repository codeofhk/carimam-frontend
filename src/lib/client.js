import { browser } from "$app/environment";
export const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Helper to attach JWT token
export async function request(path, options = {}) {
    const token =  browser ? localStorage.getItem('access_token') : null ;
    const headers = {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
        ...options.headers,
    };
    const res = await fetch(`${BASE_URL}${path}`, { ...options, headers });

    // handle http error
    if(!res.ok){
        const errorData = await res.json().catch(() => ({message: "Unknown server error"}));
        throw errorData;
    }
    
    const contentType = res.headers.get('content-type') || '';

    if (contentType.includes('application/json')){
        return await res.json();
    }else{
        return await res.text();
    }
}

export function encodeQuery(params = {}) {
    const query = new URLSearchParams();

    Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
            query.set(key, value);
        }
    });

    const result = query.toString();

    return result ? `?${result}` : '';
}