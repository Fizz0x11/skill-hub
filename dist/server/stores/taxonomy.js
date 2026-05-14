import fs from 'fs';
import path from 'path';
import os from 'os';
const STORE_DIR = path.join(os.homedir(), '.skill-hub', 'taxonomy');
const STORE_FILE = path.join(STORE_DIR, 'categories.json');
const DEFAULT_CATEGORIES = [
    { id: 'hacker', name: '黑客技术', icon: '🕵️', color: '#ef4444', description: '渗透测试、安全研究', itemTypes: ['skill', 'prompt'], createdAt: new Date().toISOString() },
    { id: 'log-analysis', name: '日志分析', icon: '📊', color: '#3b82f6', description: '日志处理、分析、可视化', itemTypes: ['skill', 'prompt'], createdAt: new Date().toISOString() },
    { id: 'agent', name: 'Agent', icon: '🤖', color: '#8b5cf6', description: 'AI Agent 相关技能', itemTypes: ['skill', 'prompt', 'agent'], createdAt: new Date().toISOString() },
    { id: 'coding', name: '编程开发', icon: '💻', color: '#10b981', description: '代码开发、调试、重构', itemTypes: ['skill', 'prompt'], createdAt: new Date().toISOString() },
    { id: 'writing', name: '写作助手', icon: '✍️', color: '#f59e0b', description: '文章写作、内容创作', itemTypes: ['skill', 'prompt'], createdAt: new Date().toISOString() },
    { id: 'devops', name: 'DevOps', icon: '🔧', color: '#06b6d4', description: 'CI/CD、部署、运维', itemTypes: ['skill', 'prompt'], createdAt: new Date().toISOString() },
];
function ensureStoreDir() {
    fs.mkdirSync(STORE_DIR, { recursive: true });
}
function loadStore() {
    ensureStoreDir();
    if (!fs.existsSync(STORE_FILE)) {
        return { categories: DEFAULT_CATEGORIES, skillCategories: {}, promptCategories: {}, agentCategories: {} };
    }
    try {
        return JSON.parse(fs.readFileSync(STORE_FILE, 'utf-8'));
    }
    catch {
        return { categories: DEFAULT_CATEGORIES, skillCategories: {}, promptCategories: {}, agentCategories: {} };
    }
}
function saveStore(store) {
    ensureStoreDir();
    fs.writeFileSync(STORE_FILE, JSON.stringify(store, null, 2));
}
export function getCategories() {
    return loadStore().categories;
}
export function addCategory(category) {
    const store = loadStore();
    const newCategory = {
        ...category,
        id: `cat_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
        createdAt: new Date().toISOString(),
    };
    store.categories.push(newCategory);
    saveStore(store);
    return newCategory;
}
export function updateCategory(id, updates) {
    const store = loadStore();
    const idx = store.categories.findIndex((c) => c.id === id);
    if (idx === -1)
        return null;
    store.categories[idx] = { ...store.categories[idx], ...updates };
    saveStore(store);
    return store.categories[idx];
}
export function deleteCategory(id) {
    const store = loadStore();
    const originalLen = store.categories.length;
    store.categories = store.categories.filter((c) => c.id !== id);
    if (store.categories.length === originalLen)
        return false;
    // Remove from all item assignments
    delete store.skillCategories[id];
    delete store.promptCategories[id];
    delete store.agentCategories[id];
    saveStore(store);
    return true;
}
export function getItemCategories(itemType, itemId) {
    const store = loadStore();
    const map = itemType === 'skill' ? store.skillCategories : itemType === 'prompt' ? store.promptCategories : store.agentCategories;
    return map[itemId] || [];
}
export function setItemCategories(itemType, itemId, categoryIds) {
    const store = loadStore();
    const map = itemType === 'skill' ? store.skillCategories : itemType === 'prompt' ? store.promptCategories : store.agentCategories;
    map[itemId] = categoryIds;
    saveStore(store);
}
export function addItemToCategory(itemType, itemId, categoryId) {
    const store = loadStore();
    const map = itemType === 'skill' ? store.skillCategories : itemType === 'prompt' ? store.promptCategories : store.agentCategories;
    if (!map[itemId])
        map[itemId] = [];
    if (!map[itemId].includes(categoryId)) {
        map[itemId].push(categoryId);
        saveStore(store);
    }
}
export function removeItemFromCategory(itemType, itemId, categoryId) {
    const store = loadStore();
    const map = itemType === 'skill' ? store.skillCategories : itemType === 'prompt' ? store.promptCategories : store.agentCategories;
    if (map[itemId]) {
        map[itemId] = map[itemId].filter((id) => id !== categoryId);
        saveStore(store);
    }
}
