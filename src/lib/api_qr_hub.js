import { request } from "./client";

export const qrHubApi = {
	getQrHubOverview: (days = 30) => {
		const qs = new URLSearchParams();
		if (days !== undefined && days !== null) qs.set("days", String(days));
		const suffix = qs.toString() ? `?${qs.toString()}` : "";

		return request(`/qr-hub/overview${suffix}`, {
			method: "GET"
		});
	},

	toggleQrPassport: (linkId) => {
		return request(`/qr-hub/passports/${linkId}/toggle`, {
			method: "POST"
		});
	}
};