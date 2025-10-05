// lib/controllers/itemsController.js
const datastore = require('../dataStore');


const VALID_SIZES = new Set(['s', 'm', 'l']);


const validate = (payload, forUpdate = false) => {
    if (!payload || typeof payload !== 'object') throw new Error('Invalid payload');
    const { name, price, size } = payload;
    if (!forUpdate) {
        if (!name) throw new Error('Missing name');
        if (price === undefined) throw new Error('Missing price');
        if (!size) throw new Error('Missing size');
    }
    if (name !== undefined && typeof name !== 'string') throw new Error('Name must be a string');
    if (price !== undefined && typeof price !== 'number') throw new Error('Price must be a number');
    if (size !== undefined && !VALID_SIZES.has(size)) throw new Error('Size must be one of s, m, l');
};


const getAll = async () => {
    return datastore.readAll();
};


const getOne = async (id) => {
    return datastore.readById(id);
};


const create = async (payload) => {
    validate(payload, false);
    const item = {
        id: undefined, // assigned by datastore
        name: payload.name,
        price: payload.price,
        size: payload.size
    };
    return datastore.create(item);
};


const update = async (id, payload) => {
    validate(payload, true);
    const existing = await datastore.readById(id);
    if (!existing) return null;
    const updated = Object.assign({}, existing, payload);
    return datastore.update(id, updated);
};


const remove = async (id) => {
    const existing = await datastore.readById(id);
    if (!existing) return null;
    await datastore.delete(id);
    return existing;
};


module.exports = { getAll, getOne, create, update, remove };