import { request } from "./client";

export const productApi = {
    getProductsTable: () => {
        return request('/product/',{
            method: 'GET'
        });
    },

    getProductsDetails: (productID, framework, sku) => {
        const params = new URLSearchParams();

        if (framework) {
            params.set('framework', framework);
        }

        if (sku && sku !== 'all') {
            params.set('sku', sku);
        }
        return request(`/product/${productID}?${params.toString()}`, {
            method: 'GET'
        });
    }
};