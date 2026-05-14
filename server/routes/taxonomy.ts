import type { FastifyInstance } from 'fastify'
import { getCategories, addCategory, updateCategory, deleteCategory, getItemCategories, setItemCategories, addItemToCategory, removeItemFromCategory } from '../stores/taxonomy.js'

export async function taxonomyRoutes(app: FastifyInstance) {
  // GET /api/categories - get all categories
  app.get('/api/categories', async () => {
    const categories = getCategories()
    return { ok: true, categories }
  })

  // POST /api/categories - create category
  app.post<{ Body: { name: string; icon?: string; color?: string; description?: string; itemTypes?: string[] } }>('/api/categories', async (req) => {
    const { name, icon, color, description, itemTypes } = req.body
    const category = addCategory({
      name,
      icon: icon || '📁',
      color: color || '#6b7280',
      description: description || '',
      itemTypes: (itemTypes as any) || ['skill'],
    })
    return { ok: true, category }
  })

  // PATCH /api/categories/:id - update category
  app.patch<{ Params: { id: string } }>('/api/categories/:id', async (req) => {
    const { id } = req.params
    const updates = req.body as { name?: string; icon?: string; color?: string; description?: string }
    const category = updateCategory(id, updates)
    if (!category) return { ok: false, error: 'Category not found' }
    return { ok: true, category }
  })

  // DELETE /api/categories/:id - delete category
  app.delete<{ Params: { id: string } }>('/api/categories/:id', async (req) => {
    const { id } = req.params
    const deleted = deleteCategory(id)
    return { ok: deleted }
  })

  // GET /api/categories/item/:type/:itemId - get categories for an item
  app.get<{ Params: { type: string; itemId: string } }>('/api/categories/item/:type/:itemId', async (req) => {
    const { type, itemId } = req.params
    if (!['skill', 'prompt', 'agent'].includes(type)) return { ok: false, error: 'Invalid type' }
    const categoryIds = getItemCategories(type as any, itemId)
    const categories = getCategories()
    const itemCategories = categories.filter((c) => categoryIds.includes(c.id))
    return { ok: true, categories: itemCategories }
  })

  // POST /api/categories/item/:type/:itemId - set categories for an item
  app.post<{ Params: { type: string; itemId: string }; Body: { categoryIds: string[] } }>('/api/categories/item/:type/:itemId', async (req) => {
    const { type, itemId } = req.params
    const { categoryIds } = req.body
    if (!['skill', 'prompt', 'agent'].includes(type)) return { ok: false, error: 'Invalid type' }
    setItemCategories(type as any, itemId, categoryIds)
    return { ok: true }
  })

  // POST /api/categories/item/:type/:itemId/add - add item to category
  app.post<{ Params: { type: string; itemId: string }; Body: { categoryId: string } }>('/api/categories/item/:type/:itemId/add', async (req) => {
    const { type, itemId } = req.params
    const { categoryId } = req.body
    if (!['skill', 'prompt', 'agent'].includes(type)) return { ok: false, error: 'Invalid type' }
    addItemToCategory(type as any, itemId, categoryId)
    return { ok: true }
  })

  // DELETE /api/categories/item/:type/:itemId/remove - remove item from category
  app.delete<{ Params: { type: string; itemId: string }; Body: { categoryId: string } }>('/api/categories/item/:type/:itemId/remove', async (req) => {
    const { type, itemId } = req.params
    const { categoryId } = req.body
    if (!['skill', 'prompt', 'agent'].includes(type)) return { ok: false, error: 'Invalid type' }
    removeItemFromCategory(type as any, itemId, categoryId)
    return { ok: true }
  })
}
