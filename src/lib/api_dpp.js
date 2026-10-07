import { request } from "./client";
import { BASE_URL } from "./api";

const API_BASE = 'http://localhost:5000/api';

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

    getPassportQRUrl: (token) => {
        return `${API_BASE}/dpp/public/${token}/qr`;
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