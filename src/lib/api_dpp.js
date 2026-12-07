import { request, BASE_URL } from "./client";

export const DPPApi = {

    getPassports: () => {
        return request("/dpp", {
            method: "GET"
        });
    },

    createPassport: (dppdata) => {
        return request("/dpp", {
            method: "POST",
            body: JSON.stringify(dppdata)
        });
    },

    updatePassport: (updatedData) => {
        return request("/dpp", {
            method: "PUT",
            body: JSON.stringify(updatedData)
        });
    },

    getPublicPassport: (token) => {
        return request(`/dpp/public/${token}`, {
            method: "GET"
        });
    },

    // In $lib/api.js (or .ts)
    getPassportQRUrl(token) {
        return `${BASE_URL}/dpp/public/${encodeURIComponent(token)}/qr`;
    },

    // Check publish status for a specific SKU / variant
    getShareStatus: (productId, variantId) => {
        return request(
            `/dpp/product/${productId}/share?variantId=${variantId}`,
            {
                method: "GET"
            }
        );
    },

    publishProduct: (productId, variantId) => {
        return request(
            `/dpp/product/${productId}/share?variantId=${variantId}`,
            {
                method: "POST"
            }
        );
    },

    unpublishProduct: (productId, variantId) => {
        return request(
            `/dpp/product/${productId}/share?variantId=${variantId}`,
            {
                method: "PATCH"
            }
        );
    },

    setPublicVisibility: (productId, variantId, isPublished) => {
        if (isPublished) {
            return DPPApi.publishProduct(productId, variantId);
        }

        return DPPApi.unpublishProduct(productId, variantId);
    }
};