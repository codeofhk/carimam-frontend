import { writable, get } from 'svelte/store';
import { materialsApi } from '$lib/api_materials.js';

function createMaterialsStore() {
    const summary = writable(null);
    const materials = writable([]);
    const options = writable({ suppliers: [], certificates: [] });
    const loading = writable(false);
    const error = writable('');

    const filters = writable({
        search: '',
        category: 'All',
        data_source: 'All',
        cert_status: 'All',
        sort_by: 'footprint_desc'
    });

    async function fetchAll() {
        loading.set(true);
        error.set('');
        try {
            const currentFilters = get(filters);
            const params = {
                search: currentFilters.search,
                category: currentFilters.category !== 'All' ? currentFilters.category : '',
                data_source: currentFilters.data_source !== 'All' ? currentFilters.data_source : '',
                cert_status: currentFilters.cert_status !== 'All' ? currentFilters.cert_status : '',
                sort_by: currentFilters.sort_by
            };

            const [sumRes, listRes, optRes] = await Promise.all([
                materialsApi.getMaterialsSummary(),
                materialsApi.getMaterials(params),
                materialsApi.getMaterialOptions()
            ]);

            summary.set(sumRes);
            materials.set(listRes.materials || []);
            options.set(optRes || { suppliers: [], certificates: [] });
        } catch (err) {
            error.set(err?.error || err?.message || 'Failed to load materials.');
        } finally {
            loading.set(false);
        }
    }

    async function refreshList() {
        const currentFilters = get(filters);
        const params = {
            search: currentFilters.search,
            category: currentFilters.category !== 'All' ? currentFilters.category : '',
            data_source: currentFilters.data_source !== 'All' ? currentFilters.data_source : '',
            cert_status: currentFilters.cert_status !== 'All' ? currentFilters.cert_status : '',
            sort_by: currentFilters.sort_by
        };
        const listRes = await materialsApi.getMaterials(params);
        materials.set(listRes.materials || []);
    }

    async function addMaterial(payload) {
        const created = await materialsApi.createMaterial(payload);
        await fetchAll();
        return created;
    }

    async function patchMaterial(id, payload) {
        const updated = await materialsApi.updateMaterial(id, payload);
        await fetchAll();
        return updated;
    }

    return {
        summary,
        materials,
        options,
        filters,
        loading,
        error,
        fetchAll,
        refreshList,
        addMaterial,
        patchMaterial
    };
}

export const materialsStore = createMaterialsStore();