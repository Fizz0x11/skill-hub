import fs from 'fs';
import path from 'path';
import os from 'os';
const STORE_DIR = path.join(os.homedir(), '.skill-hub', 'favorites');
const STORE_FILE = path.join(STORE_DIR, 'data.json');
function ensureStoreDir() {
    fs.mkdirSync(STORE_DIR, { recursive: true });
}
function loadStore() {
    ensureStoreDir();
    if (!fs.existsSync(STORE_FILE)) {
        return { favorites: {}, order: [] };
    }
    try {
        return JSON.parse(fs.readFileSync(STORE_FILE, 'utf-8'));
    }
    catch {
        return { favorites: {}, order: [] };
    }
}
function saveStore(store) {
    ensureStoreDir();
    fs.writeFileSync(STORE_FILE, JSON.stringify(store, null, 2));
}
export function getFavorites() {
    const store = loadStore();
    return store.order.map((id) => store.favorites[id]).filter(Boolean);
}
export function addFavorite(skillId) {
    const store = loadStore();
    if (store.favorites[skillId]) {
        return store.favorites[skillId];
    }
    const fav = {
        skillId,
        addedAt: new Date().toISOString(),
        customTags: [],
        notes: '',
        order: store.order.length,
    };
    store.favorites[skillId] = fav;
    store.order.push(skillId);
    saveStore(store);
    return fav;
}
export function removeFavorite(skillId) {
    const store = loadStore();
    if (!store.favorites[skillId])
        return false;
    delete store.favorites[skillId];
    store.order = store.order.filter((id) => id !== skillId);
    store.order.forEach((id, idx) => {
        if (store.favorites[id])
            store.favorites[id].order = idx;
    });
    saveStore(store);
    return true;
}
export function updateFavorite(skillId, updates) {
    const store = loadStore();
    if (!store.favorites[skillId])
        return null;
    store.favorites[skillId] = { ...store.favorites[skillId], ...updates };
    saveStore(store);
    return store.favorites[skillId];
}
export function isFavorite(skillId) {
    const store = loadStore();
    return !!store.favorites[skillId];
}
export function reorderFavorites(orderedIds) {
    const store = loadStore();
    store.order = orderedIds.filter((id) => store.favorites[id]);
    orderedIds.forEach((id, idx) => {
        if (store.favorites[id])
            store.favorites[id].order = idx;
    });
    saveStore(store);
}
