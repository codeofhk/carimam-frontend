import { browser } from "$app/environment";
import Header from "./components/dashboard/Header.svelte";
import { request, BASE_URL } from "./client";
import { dashboardApi } from "./api_dashboard";
import { DPPApi } from "./api_dpp";
import { suppliersApi } from "./api_suppliers";
import { productApi } from "./api_product";
import { factoryApi } from "./api_factories";
import { sourcesApi } from '$lib/api_sources.js';
import { corporateApi } from "./api_corporate";
import { rulesApi } from "./api_rules";
import { qrHubApi } from "./api_qr_hub";



// Helper to attach JWT token

export const api = {
    login: (email, password) =>
        request('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password }),
        }),
    forgotPassword: (email) =>
        request('/auth/forgot-password', {
            method: 'POST',
            body: JSON.stringify({ email }),
        }),
    // SSO URLs – will redirect the browser
    googleLoginUrl: `${BASE_URL}/api/auth/sso/google`,
    microsoftLoginUrl: `${BASE_URL}/api/auth/sso/microsoft`,

    getProfile: (access_token) => 
        request("/auth/profile", { 
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${access_token}`
            }
        }),
        
    ...dashboardApi,
    ...DPPApi,
    ...suppliersApi,
    ...productApi,
    ...factoryApi,
    ...sourcesApi,
    ...corporateApi,
    ...rulesApi,
    ...qrHubApi
};