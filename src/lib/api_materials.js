import { request, encodeQuery, BASE_URL } from './client.js';

export const materialsApi = {
    getMaterialsSummary() {
        return request('/materials/summary', { method: 'GET' });
    },

    getMaterials(params = {}) {
        return request(`/materials${encodeQuery(params)}`, { method: 'GET' });
    },

    createMaterial(payload) {
        return request('/materials', {
            method: 'POST',
            body: JSON.stringify(payload)
        });
    },

    updateMaterial(id, payload) {
        return request(`/materials/${id}`, {
            method: 'PATCH',
            body: JSON.stringify(payload)
        });
    },

    simulateSubstitution(payload) {
        return request('/materials/simulate', {
            method: 'POST',
            body: JSON.stringify(payload)
        });
    },

    getMaterialOptions() {
        return request('/materials/options', { method: 'GET' });
    },

    async exportMaterialsCsv() {
        const token = localStorage.getItem('access_token');
        const res = await fetch(`${BASE_URL}/materials/export`, {
            headers: token ? { Authorization: `Bearer ${token}` } : {}
        });
        if (!res.ok) throw new Error('Failed to export CSV');
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'carimam_material_emission_factors.csv';
        a.click();
        URL.revokeObjectURL(url);
    }
};