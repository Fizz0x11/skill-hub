import { getFavorites, addFavorite, removeFavorite, updateFavorite, isFavorite, reorderFavorites } from '../stores/favorites.js';
export async function favoritesRoutes(app) {
    // GET /api/favorites - get all favorites
    app.get('/api/favorites', async () => {
        const favorites = getFavorites();
        return { ok: true, favorites };
    });
    // POST /api/favorites/:skillId - add to favorites
    app.post('/api/favorites/:skillId', async (req) => {
        const { skillId } = req.params;
        const fav = addFavorite(skillId);
        return { ok: true, favorite: fav };
    });
    // DELETE /api/favorites/:skillId - remove from favorites
    app.delete('/api/favorites/:skillId', async (req) => {
        const { skillId } = req.params;
        removeFavorite(skillId);
        return { ok: true };
    });
    // PATCH /api/favorites/:skillId - update favorite
    app.patch('/api/favorites/:skillId', async (req) => {
        const { skillId } = req.params;
        const updates = req.body;
        const fav = updateFavorite(skillId, updates);
        if (!fav)
            return { ok: false, error: 'Not found' };
        return { ok: true, favorite: fav };
    });
    // GET /api/favorites/:skillId - check if favorited
    app.get('/api/favorites/:skillId/status', async (req) => {
        const { skillId } = req.params;
        return { ok: true, favorited: isFavorite(skillId) };
    });
    // POST /api/favorites/reorder - reorder favorites
    app.post('/api/favorites/reorder', async (req) => {
        const { orderedIds } = req.body;
        reorderFavorites(orderedIds);
        return { ok: true };
    });
}
