import { request, encodeQuery } from "./client";

export const factoryApi = {
    // -------------------------------------------------------------------------
    // Factories
    // -------------------------------------------------------------------------

    getFactories(params = {}) {
        return request(
            `/factories${encodeQuery(params)}`,
            {
                method: "GET",
            }
        );
    },

    getFactory(factoryId) {
        return request(
            `/factories/${factoryId}`,
            {
                method: "GET",
            }
        );
    },

    getFactoryOverview(factoryId, year) {
        return request(
            `/factories/${factoryId}/overview${encodeQuery({
                year,
            })}`,
            {
                method: "GET",
            }
        );
    },

    createFactory(payload) {
        return request(
            "/factories",
            {
                method: "POST",
                body: JSON.stringify(payload),
            }
        );
    },

    updateFactory(factoryId, payload) {
        return request(
            `/factories/${factoryId}`,
            {
                method: "PATCH",
                body: JSON.stringify(payload),
            }
        );
    },

    archiveFactory(factoryId) {
        return request(
            `/factories/${factoryId}`,
            {
                method: "DELETE",
            }
        );
    },

    // -------------------------------------------------------------------------
    // Factory processes
    // -------------------------------------------------------------------------

    getFactoryProcesses(factoryId) {
        return request(
            `/factories/${factoryId}/processes`,
            {
                method: "GET",
            }
        );
    },

    addFactoryProcess(factoryId, payload) {
        return request(
            `/factories/${factoryId}/processes`,
            {
                method: "POST",
                body: JSON.stringify(payload),
            }
        );
    },

    updateFactoryProcess(
        factoryId,
        factoryProcessId,
        payload
    ) {
        return request(
            `/factories/${factoryId}/processes/${factoryProcessId}`,
            {
                method: "PATCH",
                body: JSON.stringify(payload),
            }
        );
    },

    removeFactoryProcess(
        factoryId,
        factoryProcessId
    ) {
        return request(
            `/factories/${factoryId}/processes/${factoryProcessId}`,
            {
                method: "DELETE",
            }
        );
    },

    // -------------------------------------------------------------------------
    // Factory energy profiles
    // -------------------------------------------------------------------------

    getFactoryEnergyProfiles(factoryId, year) {
        return request(
            `/factories/${factoryId}/energy-profiles${encodeQuery({
                year,
            })}`,
            {
                method: "GET",
            }
        );
    },

    createFactoryEnergyProfile(
        factoryId,
        payload
    ) {
        return request(
            `/factories/${factoryId}/energy-profiles`,
            {
                method: "POST",
                body: JSON.stringify(payload),
            }
        );
    },

    getFactoryEnergyProfile(
        factoryId,
        profileId
    ) {
        return request(
            `/factories/${factoryId}/energy-profiles/${profileId}`,
            {
                method: "GET",
            }
        );
    },

    updateFactoryEnergyProfile(
        factoryId,
        profileId,
        payload
    ) {
        return request(
            `/factories/${factoryId}/energy-profiles/${profileId}`,
            {
                method: "PATCH",
                body: JSON.stringify(payload),
            }
        );
    },

    // -------------------------------------------------------------------------
    // Factory energy sources
    // -------------------------------------------------------------------------

    getFactoryEnergySources(
        factoryId,
        profileId
    ) {
        return request(
            `/factories/${factoryId}/energy-profiles/${profileId}/sources`,
            {
                method: "GET",
            }
        );
    },

    addFactoryEnergySource(
        factoryId,
        profileId,
        payload
    ) {
        return request(
            `/factories/${factoryId}/energy-profiles/${profileId}/sources`,
            {
                method: "POST",
                body: JSON.stringify(payload),
            }
        );
    },

    updateFactoryEnergySource(
        factoryId,
        profileId,
        sourceId,
        payload
    ) {
        return request(
            `/factories/${factoryId}/energy-profiles/${profileId}/sources/${sourceId}`,
            {
                method: "PATCH",
                body: JSON.stringify(payload),
            }
        );
    },

    removeFactoryEnergySource(
        factoryId,
        profileId,
        sourceId
    ) {
        return request(
            `/factories/${factoryId}/energy-profiles/${profileId}/sources/${sourceId}`,
            {
                method: "DELETE",
            }
        );
    },

    // -------------------------------------------------------------------------
    // Factory energy bills
    // -------------------------------------------------------------------------

    getFactoryEnergyBills(
        factoryId,
        params = {}
    ) {
        return request(
            `/factories/${factoryId}/energy-bills${encodeQuery(params)}`,
            {
                method: "GET",
            }
        );
    },

    createFactoryEnergyBill(
        factoryId,
        payload
    ) {
        return request(
            `/factories/${factoryId}/energy-bills`,
            {
                method: "POST",
                body: JSON.stringify(payload),
            }
        );
    },

    getFactoryEnergyBill(
        factoryId,
        billId
    ) {
        return request(
            `/factories/${factoryId}/energy-bills/${billId}`,
            {
                method: "GET",
            }
        );
    },

    updateFactoryEnergyBill(
        factoryId,
        billId,
        payload
    ) {
        return request(
            `/factories/${factoryId}/energy-bills/${billId}`,
            {
                method: "PATCH",
                body: JSON.stringify(payload),
            }
        );
    },

    removeFactoryEnergyBill(
        factoryId,
        billId
    ) {
        return request(
            `/factories/${factoryId}/energy-bills/${billId}`,
            {
                method: "DELETE",
            }
        );
    },

    verifyFactoryEnergyBill(
        factoryId,
        billId,
        payload = {}
    ) {
        return request(
            `/factories/${factoryId}/energy-bills/${billId}/verify`,
            {
                method: "POST",
                body: JSON.stringify(payload),
            }
        );
    },

    rejectFactoryEnergyBill(
        factoryId,
        billId,
        payload = {}
    ) {
        return request(
            `/factories/${factoryId}/energy-bills/${billId}/reject`,
            {
                method: "POST",
                body: JSON.stringify(payload),
            }
        );
    },

    // -------------------------------------------------------------------------
    // Factory year summaries
    // -------------------------------------------------------------------------

    getFactorySummaries(
        factoryId,
        year
    ) {
        return request(
            `/factories/${factoryId}/summaries${encodeQuery({
                year,
            })}`,
            {
                method: "GET",
            }
        );
    },

    getFactorySummary(
        factoryId,
        year
    ) {
        return request(
            `/factories/${factoryId}/summaries/${year}`,
            {
                method: "GET",
            }
        );
    },

    // -------------------------------------------------------------------------
    // Calculation releases
    // -------------------------------------------------------------------------

    getCalculationReleases(status) {
        return request(
            `/calculation-releases${encodeQuery({
                status,
            })}`,
            {
                method: "GET",
            }
        );
    },

    createCalculationRelease(payload) {
        return request(
            "/calculation-releases",
            {
                method: "POST",
                body: JSON.stringify(payload),
            }
        );
    },

    getCalculationRelease(releaseId) {
        return request(
            `/calculation-releases/${releaseId}`,
            {
                method: "GET",
            }
        );
    },

    updateCalculationRelease(
        releaseId,
        payload
    ) {
        return request(
            `/calculation-releases/${releaseId}`,
            {
                method: "PATCH",
                body: JSON.stringify(payload),
            }
        );
    },

    activateCalculationRelease(
        releaseId,
        payload = {}
    ) {
        return request(
            `/calculation-releases/${releaseId}/activate`,
            {
                method: "POST",
                body: JSON.stringify(payload),
            }
        );
    },

    closeCalculationRelease(
        releaseId,
        payload = {}
    ) {
        return request(
            `/calculation-releases/${releaseId}/close`,
            {
                method: "POST",
                body: JSON.stringify(payload),
            }
        );
    },
};