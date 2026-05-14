import fs from 'fs'
import path from 'path'
import os from 'os'

const STORE_DIR = path.join(os.homedir(), '.skill-hub', 'favorites')
const STORE_FILE = path.join(STORE_DIR, 'data.json')

export interface Favorite {
  skillId: string
  addedAt: string
  customTags: string[]
  notes: string
  coverPath?: string
  usageTips?: string
  order: number
}

interface FavoritesStore {
  favorites: Record<string, Favorite>
  order: string[]
}

function ensureStoreDir() {
  fs.mkdirSync(STORE_DIR, { recursive: true })
}

function loadStore(): FavoritesStore {
  ensureStoreDir()
  if (!fs.existsSync(STORE_FILE)) {
    return { favorites: {}, order: [] }
  }
  try {
    return JSON.parse(fs.readFileSync(STORE_FILE, 'utf-8'))
  } catch {
    return { favorites: {}, order: [] }
  }
}

function saveStore(store: FavoritesStore) {
  ensureStoreDir()
  fs.writeFileSync(STORE_FILE, JSON.stringify(store, null, 2))
}

export function getFavorites(): Favorite[] {
  const store = loadStore()
  return store.order.map((id) => store.favorites[id]).filter(Boolean)
}

export function addFavorite(skillId: string): Favorite {
  const store = loadStore()
  if (store.favorites[skillId]) {
    return store.favorites[skillId]
  }
  const fav: Favorite = {
    skillId,
    addedAt: new Date().toISOString(),
    customTags: [],
    notes: '',
    order: store.order.length,
  }
  store.favorites[skillId] = fav
  store.order.push(skillId)
  saveStore(store)
  return fav
}

export function removeFavorite(skillId: string): boolean {
  const store = loadStore()
  if (!store.favorites[skillId]) return false
  delete store.favorites[skillId]
  store.order = store.order.filter((id) => id !== skillId)
  store.order.forEach((id, idx) => {
    if (store.favorites[id]) store.favorites[id].order = idx
  })
  saveStore(store)
  return true
}

export function updateFavorite(skillId: string, updates: Partial<Pick<Favorite, 'customTags' | 'notes' | 'coverPath' | 'usageTips'>>): Favorite | null {
  const store = loadStore()
  if (!store.favorites[skillId]) return null
  store.favorites[skillId] = { ...store.favorites[skillId], ...updates }
  saveStore(store)
  return store.favorites[skillId]
}

export function isFavorite(skillId: string): boolean {
  const store = loadStore()
  return !!store.favorites[skillId]
}

export function reorderFavorites(orderedIds: string[]): void {
  const store = loadStore()
  store.order = orderedIds.filter((id) => store.favorites[id])
  orderedIds.forEach((id, idx) => {
    if (store.favorites[id]) store.favorites[id].order = idx
  })
  saveStore(store)
}
