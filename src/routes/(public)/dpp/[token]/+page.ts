import { api } from '$lib/api'

export async function load({ params }) {
    const token = params.token

    if (!token) {
        throw new Error('Missing DPP token');
    }

    const product = await api.getPublicPassport(token);

    return {
        product
    }
}