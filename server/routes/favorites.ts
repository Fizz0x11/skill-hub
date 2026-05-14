import type { FastifyInstance } from 'fastify'
import { getFavorites, addFavorite, removeFavorite, updateFavorite, isFavorite, reorderFavorites } from '../stores/favorites.js'

export async function favoritesRoutes(app: FastifyInstance) {
  // GET /api/favorites - get all favorites
  app.get('/api/favorites', async () => {
    const favorites = getFavorites()
    return { ok: true, favorites }
  })

  // POST /api/favorites/:skillId - add to favorites
  app.post<{ Params: { skillId: string } }>('/api/favorites/:skillId', async (req) => {
    const { skillId } = req.params
    const fav = addFavorite(skillId)
    return { ok: true, favorite: fav }
  })

  // DELETE /api/favorites/:skillId - remove from favorites
  app.delete<{ Params: { skillId: string } }>('/api/favorites/:skillId', async (req) => {
    const { skillId } = req.params
    removeFavorite(skillId)
    return { ok: true }
  })

  // PATCH /api/favorites/:skillId - update favorite
  app.patch<{ Params: { skillId: string } }>('/api/favorites/:skillId', async (req) => {
    const { skillId } = req.params
    const updates = req.body as { customTags?: string[]; notes?: string; coverPath?: string }
    const fav = updateFavorite(skillId, updates)
    if (!fav) return { ok: false, error: 'Not found' }
    return { ok: true, favorite: fav }
  })

  // GET /api/favorites/:skillId - check if favorited
  app.get<{ Params: { skillId: string } }>('/api/favorites/:skillId/status', async (req) => {
    const { skillId } = req.params
    return { ok: true, favorited: isFavorite(skillId) }
  })

  // POST /api/favorites/reorder - reorder favorites
  app.post<{ Body: { orderedIds: string[] } }>('/api/favorites/reorder', async (req) => {
    const { orderedIds } = req.body
    reorderFavorites(orderedIds)
    return { ok: true }
  })
}
