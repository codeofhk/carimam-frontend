import { request } from "./client";

export const rulesApi = {

    getRules: (params = {}) => {
        const qs = new URLSearchParams();
        if (params.scope) qs.set("scope", params.scope);
        if (params.status) qs.set("status", params.status);
        const suffix = qs.toString() ? `?${qs.toString()}` : "";

        return request(`/rules${suffix}`, {
            method: "GET"
        });
    },

    createRule: (payload) => {
        return request("/rules", {
            method: "POST",
            body: JSON.stringify(payload)
        });
    },

    updateRule: (ruleId, payload) => {
        return request(`/rules/${ruleId}`, {
            method: "PATCH",
            body: JSON.stringify(payload)
        });
    },

    toggleRule: (ruleId) => {
        return request(`/rules/${ruleId}/toggle`, {
            method: "POST"
        });
    },

    deleteRule: (ruleId) => {
        return request(`/rules/${ruleId}`, {
            method: "DELETE"
        });
    }
};