// lib/dataStore.js
const fs = require('fs').promises;
const path = require('path');
const { randomUUID } = require('crypto');

const DATA_FILE = path.join(__dirname, '..', 'data', 'items.json');

const ensureFile = async () => {
    try {
        await fs.access(DATA_FILE);
    } catch (err) {
        // create folder & file
        await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
        await fs.writeFile(DATA_FILE, JSON.stringify([]), 'utf8');
    }
};

const readRaw = async () => {
    await ensureFile();
    const text = await fs.readFile(DATA_FILE, 'utf8');
    try { return JSON.parse(text || '[]'); } catch (err) { return []; }
};

const writeRaw = async (arr) => {
    await fs.writeFile(DATA_FILE, JSON.stringify(arr, null, 2), 'utf8');
};

const readAll = async () => {
    return readRaw();
};

const readById = async (id) => {
    const all = await readRaw();
    return all.find(i => String(i.id) === String(id)) || null;
};

const create = async (item) => {
    const all = await readRaw();
    const id = randomUUID();
    const newItem = Object.assign({ id }, item);
    all.push(newItem);
    await writeRaw(all);
    return newItem;
};

const update = async (id, updatedItem) => {
    const all = await readRaw();
    const idx = all.findIndex(i => String(i.id) === String(id));
    if (idx === -1) return null;
    all[idx] = Object.assign({}, all[idx], updatedItem, { id: all[idx].id });
    await writeRaw(all);
    return all[idx];
};

const remove = async (id) => {
    const all = await readRaw();
    const idx = all.findIndex(i => String(i.id) === String(id));
    if (idx === -1) return null;
    const [removed] = all.splice(idx, 1);
    await writeRaw(all);
    return removed;
};

module.exports = { readAll, readById, create, update, delete: remove };
