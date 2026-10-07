import { request } from "./client";

export const suppliersApi = {

    getSuppliers: () => 
    { return request("/suppliers", { method: 'GET' })} ,

    createSupplier: (supplierData) => 
        {return request("/suppliers", {
            method: 'POST',
            body: JSON.stringify(supplierData)
        })},

    getSupplierProducts: (supplierId) => 
    { return request(`/suppliers/${supplierId}/products`, { method: 'GET' }) }
}