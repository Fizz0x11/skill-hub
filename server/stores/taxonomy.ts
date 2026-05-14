import fs from 'fs'
import path from 'path'
import os from 'os'

const STORE_DIR = path.join(os.homedir(), '.skill-hub', 'taxonomy')
const STORE_FILE = path.join(STORE_DIR, 'categories.json')

export interface Category {
  id: string
  name: string
  icon: string
  color: string
  description: string
  itemTypes: ('skill' | 'prompt' | 'agent')[] // which types this category applies to
  createdAt: string
}

interface TaxonomyStore {
  categories: Category[]
  skillCategories: Record<string, string[]> // skillId -> categoryIds
  promptCategories: Record<string, string[]> // promptId -> categoryIds
  agentCategories: Record<string, string[]> // agentId -> categoryIds
}

const DEFAULT_CATEGORIES: Category[] = [
  { id: 'hacker', name: '黑客技术', icon: '🕵️', color: '#ef4444', description: '渗透测试、安全研究', itemTypes: ['skill', 'prompt'], createdAt: new Date().toISOString() },
  { id: 'log-analysis', name: '日志分析', icon: '📊', color: '#3b82f6', description: '日志处理、分析、可视化', itemTypes: ['skill', 'prompt'], createdAt: new Date().toISOString() },
  { id: 'agent', name: 'Agent', icon: '🤖', color: '#8b5cf6', description: 'AI Agent 相关技能', itemTypes: ['skill', 'prompt', 'agent'], createdAt: new Date().toISOString() },
  { id: 'coding', name: '编程开发', icon: '💻', color: '#10b981', description: '代码开发、调试、重构', itemTypes: ['skill', 'prompt'], createdAt: new Date().toISOString() },
  { id: 'writing', name: '写作助手', icon: '✍️', color: '#f59e0b', description: '文章写作、内容创作', itemTypes: ['skill', 'prompt'], createdAt: new Date().toISOString() },
  { id: 'devops', name: 'DevOps', icon: '🔧', color: '#06b6d4', description: 'CI/CD、部署、运维', itemTypes: ['skill', 'prompt'], createdAt: new Date().toISOString() },
]

function ensureStoreDir() {
  fs.mkdirSync(STORE_DIR, { recursive: true })
}

function loadStore(): TaxonomyStore {
  ensureStoreDir()
  if (!fs.existsSync(STORE_FILE)) {
    return { categories: DEFAULT_CATEGORIES, skillCategories: {}, promptCategories: {}, agentCategories: {} }
  }
  try {
    return JSON.parse(fs.readFileSync(STORE_FILE, 'utf-8'))
  } catch {
    return { categories: DEFAULT_CATEGORIES, skillCategories: {}, promptCategories: {}, agentCategories: {} }
  }
}

function saveStore(store: TaxonomyStore) {
  ensureStoreDir()
  fs.writeFileSync(STORE_FILE, JSON.stringify(store, null, 2))
}

export function getCategories(): Category[] {
  return loadStore().categories
}

export function addCategory(category: Omit<Category, 'id' | 'createdAt'>): Category {
  const store = loadStore()
  const newCategory: Category = {
    ...category,
    id: `cat_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    createdAt: new Date().toISOString(),
  }
  store.categories.push(newCategory)
  saveStore(store)
  return newCategory
}

export function updateCategory(id: string, updates: Partial<Pick<Category, 'name' | 'icon' | 'color' | 'description'>>): Category | null {
  const store = loadStore()
  const idx = store.categories.findIndex((c) => c.id === id)
  if (idx === -1) return null
  store.categories[idx] = { ...store.categories[idx], ...updates }
  saveStore(store)
  return store.categories[idx]
}

export function deleteCategory(id: string): boolean {
  const store = loadStore()
  const originalLen = store.categories.length
  store.categories = store.categories.filter((c) => c.id !== id)
  if (store.categories.length === originalLen) return false
  // Remove from all item assignments
  delete store.skillCategories[id]
  delete store.promptCategories[id]
  delete store.agentCategories[id]
  saveStore(store)
  return true
}

export function getItemCategories(itemType: 'skill' | 'prompt' | 'agent', itemId: string): string[] {
  const store = loadStore()
  const map = itemType === 'skill' ? store.skillCategories : itemType === 'prompt' ? store.promptCategories : store.agentCategories
  return map[itemId] || []
}

export function setItemCategories(itemType: 'skill' | 'prompt' | 'agent', itemId: string, categoryIds: string[]): void {
  const store = loadStore()
  const map = itemType === 'skill' ? store.skillCategories : itemType === 'prompt' ? store.promptCategories : store.agentCategories
  map[itemId] = categoryIds
  saveStore(store)
}

export function addItemToCategory(itemType: 'skill' | 'prompt' | 'agent', itemId: string, categoryId: string): void {
  const store = loadStore()
  const map = itemType === 'skill' ? store.skillCategories : itemType === 'prompt' ? store.promptCategories : store.agentCategories
  if (!map[itemId]) map[itemId] = []
  if (!map[itemId].includes(categoryId)) {
    map[itemId].push(categoryId)
    saveStore(store)
  }
}

export function removeItemFromCategory(itemType: 'skill' | 'prompt' | 'agent', itemId: string, categoryId: string): void {
  const store = loadStore()
  const map = itemType === 'skill' ? store.skillCategories : itemType === 'prompt' ? store.promptCategories : store.agentCategories
  if (map[itemId]) {
    map[itemId] = map[itemId].filter((id) => id !== categoryId)
    saveStore(store)
  }
}
