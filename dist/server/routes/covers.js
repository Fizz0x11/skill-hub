import fs from 'fs';
import path from 'path';
import os from 'os';
const COVERS_DIR = path.join(os.homedir(), '.skill-hub', 'covers');
function ensureCoversDir() {
    fs.mkdirSync(COVERS_DIR, { recursive: true });
}
function getCoverPath(skillId, ext = 'png') {
    return path.join(COVERS_DIR, `${skillId}.${ext}`);
}
export async function coversRoutes(app) {
    ensureCoversDir();
    // GET /api/covers/:skillId - get cover image
    app.get('/api/covers/:skillId', async (req, reply) => {
        const { skillId } = req.params;
        // Try png first, then jpg
        const pngPath = getCoverPath(skillId, 'png');
        const jpgPath = getCoverPath(skillId, 'jpg');
        if (fs.existsSync(pngPath)) {
            return reply.type('image/png').send(fs.readFileSync(pngPath));
        }
        else if (fs.existsSync(jpgPath)) {
            return reply.type('image/jpeg').send(fs.readFileSync(jpgPath));
        }
        return reply.status(404).send({ error: 'Cover not found' });
    });
    // POST /api/covers/:skillId - upload cover image
    app.post('/api/covers/:skillId', async (req, reply) => {
        const { skillId } = req.params;
        const data = await req.formData();
        const file = data.get('file');
        if (!file) {
            return reply.status(400).send({ error: 'No file provided' });
        }
        const ext = file.name.split('.').pop()?.toLowerCase() || 'png';
        const coverPath = getCoverPath(skillId, ext);
        // Save file
        const buffer = Buffer.from(await file.arrayBuffer());
        fs.writeFileSync(coverPath, buffer);
        return { ok: true, coverPath: `/api/covers/${skillId}` };
    });
    // DELETE /api/covers/:skillId - delete cover
    app.delete('/api/covers/:skillId', async (req) => {
        const { skillId } = req.params;
        const pngPath = getCoverPath(skillId, 'png');
        const jpgPath = getCoverPath(skillId, 'jpg');
        let deleted = false;
        if (fs.existsSync(pngPath)) {
            fs.unlinkSync(pngPath);
            deleted = true;
        }
        if (fs.existsSync(jpgPath)) {
            fs.unlinkSync(jpgPath);
            deleted = true;
        }
        return { ok: deleted };
    });
}
