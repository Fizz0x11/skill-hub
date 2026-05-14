import type { FastifyInstance } from 'fastify'
import fs from 'fs'
import path from 'path'
import { getCachedResult } from './skills.js'

export interface FileNode {
  name: string
  type: 'file' | 'directory'
  children?: FileNode[]
  size?: number
  modified?: string
}

function buildFileTree(dirPath: string, relativePath: string = ''): FileNode[] {
  try {
    const entries = fs.readdirSync(dirPath, { withFileTypes: true })
    return entries
      .sort((a, b) => {
        // Directories first, then files
        if (a.isDirectory() && !b.isDirectory()) return -1
        if (!a.isDirectory() && b.isDirectory()) return 1
        return a.name.localeCompare(b.name)
      })
      .map((entry) => {
        const entryPath = path.join(dirPath, entry.name)
        const relPath = relativePath ? `${relativePath}/${entry.name}` : entry.name
        if (entry.isDirectory()) {
          return {
            name: entry.name,
            type: 'directory' as const,
            children: buildFileTree(entryPath, relPath),
          }
        } else {
          const stats = fs.statSync(entryPath)
          return {
            name: entry.name,
            type: 'file' as const,
            size: stats.size,
            modified: stats.mtime.toISOString(),
          }
        }
      })
  } catch {
    return []
  }
}

export async function skillStructureRoutes(app: FastifyInstance) {
  // GET /api/skills/:skillId/structure - get file tree for a skill
  app.get<{ Params: { skillId: string } }>('/api/skills/:skillId/structure', async (req, reply) => {
    const { skillId } = req.params
    // Get scan result to find skill path
    const scanResult = getCachedResult()
    if (!scanResult) {
      return reply.status(404).send({ error: 'Scan not available' })
    }

    const skill = scanResult.skills.find((s) => s.id === skillId)
    if (!skill) {
      return reply.status(404).send({ error: 'Skill not found' })
    }

    const realPath = skill.realPath || skill.path
    if (!fs.existsSync(realPath)) {
      return reply.status(404).send({ error: 'Skill directory not found' })
    }

    const tree = buildFileTree(realPath)
    return {
      ok: true,
      skillId,
      skillName: skill.name,
      path: realPath,
      tree,
    }
  })
}
