import { request, encodeQuery, BASE_URL } from "./client";

export const corporateApi = {
  getCorporateSummary: () => request('/corporate/summary', { method: 'GET' }),

  getCorpSuppliers: (params = {}) =>
    request(`/corporate/suppliers${encodeQuery(params)}`, { method: 'GET' }),
  createCorpSupplier: (payload) =>
    request('/corporate/suppliers', { method: 'POST', body: JSON.stringify(payload) }),
  getCorpSupplierDetail: (id) =>
    request(`/corporate/suppliers/${id}`, { method: 'GET' }),
  requestCorpSupplierData: (id) =>
    request(`/corporate/suppliers/${id}/request-data`, { method: 'POST' }),
  exportCorpSuppliersUrl: `${BASE_URL}/corporate/suppliers/export`,

  getCorpCertificates: (params = {}) =>
    request(`/corporate/certificates${encodeQuery(params)}`, { method: 'GET' }),
  uploadCorpCertificate: (formData) => uploadMultipart('/corporate/certificates', formData),
  getCorpCertificateFileUrl: (id, download = false) =>
    `${BASE_URL}/corporate/certificates/${id}/file${download ? '?download=1' : ''}`,

  getCorpBatches: (params = {}) =>
    request(`/corporate/batches${encodeQuery(params)}`, { method: 'GET' }),
  createCorpBatch: (payload) =>
    request('/corporate/batches', { method: 'POST', body: JSON.stringify(payload) }),
  publishCorpBatchDpp: (id) =>
    request(`/corporate/batches/${id}/publish-dpp`, { method: 'PATCH' }),
  getCorpSerials: (params = {}) =>
    request(`/corporate/serials${encodeQuery(params)}`, { method: 'GET' }),
  getCorpPassport: (identifier) =>
    request(`/corporate/passport/${identifier}`, { method: 'GET' }),
};