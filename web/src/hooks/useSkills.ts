import { useState, useCallback } from 'react'
import type { AgentId } from '../agents'
import type { HealthReport, MergeSuggestion, CategorySummary } from '../components/HealthPanel'

export interface Skill {
  id: string
  name: string
  description: string
  scope: 'global' | 'project' | 'plugin'
  agent: AgentId
  source: 'local' | 'newmax' | 'agents' | 'symlink' | 'unknown'
  category: string
  path: string
  realPath: string
  symlinkTarget?: string
  projectName?: string
  projectPath?: string
  frontmatter: Record<string, any>
  content: string
  files: string[]
  enabled: boolean
  hasConflict: boolean
  lastModified: string
}

export interface Stats {
  total: number
  global: number
  project: number
  bySource: Record<string, number>
  byAgent: Record<string, number>
  byCategory: Record<string, number>
}

export interface Project {
  name: string
  path: string
  skillCount: number
}

export interface ConflictGroup {
  name: string
  skills: Skill[]
}

export interface Favorite {
  skillId: string
  addedAt: string
  customTags: string[]
  notes: string
  coverPath?: string
  order: number
}

export function useSkills() {
  const [allSkills, setAllSkills] = useState<Skill[]>([])
  const [skills, setSkills] = useState<Skill[]>([])
  const [stats, setStats] = useState<Stats>({ total: 0, global: 0, project: 0, bySource: {}, byAgent: {}, byCategory: {} })
  const [projects, setProjects] = useState<Project[]>([])
  const [conflicts, setConflicts] = useState<ConflictGroup[]>([])
  const [categories, setCategories] = useState<CategorySummary[]>([])
  const [health, setHealth] = useState<HealthReport | null>(null)
  const [mergeSuggestions, setMergeSuggestions] = useState<MergeSuggestion[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [favorites, setFavorites] = useState<Favorite[]>([])
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(new Set())

  const scan = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/scan')
      if (!res.ok) throw new Error('Scan failed')
      const data = await res.json()
      setAllSkills(data.skills)
      setSkills(data.skills)
      setStats(data.stats)
      setProjects(data.projects)
      setConflicts(data.conflicts)
      setCategories(data.categories || [])
      setHealth(data.health || null)
      setMergeSuggestions(data.mergeSuggestions || [])
    } catch (e: any) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, [])

  const filterSkills = useCallback(
    (opts: { scope?: string; source?: string; agent?: string; category?: string; search?: string; project?: string; conflictOnly?: boolean }) => {
      let filtered = [...allSkills]

      if (opts.scope && opts.scope !== 'all') {
        filtered = filtered.filter((s) => s.scope === opts.scope)
      }
      if (opts.source && opts.source !== 'all') {
        filtered = filtered.filter((s) => s.source === opts.source)
      }
      if (opts.agent && opts.agent !== 'all') {
        filtered = filtered.filter((s) => s.agent === opts.agent)
      }
      if (opts.category && opts.category !== 'all') {
        filtered = filtered.filter((s) => s.category === opts.category)
      }
      if (opts.project && opts.project !== 'all') {
        filtered = filtered.filter((s) => s.projectPath === opts.project || (opts.project === 'global' && s.scope === 'global'))
      }
      if (opts.conflictOnly) {
        filtered = filtered.filter((s) => s.hasConflict)
      }
      if (opts.search) {
        const q = opts.search.toLowerCase()
        filtered = filtered.filter(
          (s) =>
            s.name.toLowerCase().includes(q) ||
            s.description.toLowerCase().includes(q) ||
            s.source.toLowerCase().includes(q),
        )
      }

      setSkills(filtered)
    },
    [allSkills],
  )

  return {
    allSkills,
    skills,
    stats,
    projects,
    conflicts,
    categories,
    health,
    mergeSuggestions,
    loading,
    error,
    scan,
    filterSkills,
    favorites,
    favoriteIds,
    loadFavorites: async () => {
      const res = await fetch('/api/favorites')
      const data = await res.json()
      const favs: Favorite[] = data.favorites || []
      setFavorites(favs)
      setFavoriteIds(new Set(favs.map((f) => f.skillId)))
      return favs
    },
    toggleFavorite: async (skillId: string) => {
      const res = await fetch(`/api/favorites/${skillId}`, { method: 'POST' })
      const data = await res.json()
      if (data.ok) {
        const fav = data.favorite
        if (fav) {
          setFavorites((prev) => [...prev, fav])
          setFavoriteIds((prev) => new Set([...prev, skillId]))
        } else {
          setFavorites((prev) => prev.filter((f) => f.skillId !== skillId))
          setFavoriteIds((prev) => {
            const next = new Set(prev)
            next.delete(skillId)
            return next
          })
        }
      }
      return data.ok
    },
    updateFavorite: async (skillId: string, updates: { customTags?: string[]; notes?: string }) => {
      const res = await fetch(`/api/favorites/${skillId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      })
      const data = await res.json()
      if (data.favorite) {
        setFavorites((prev) => prev.map((f) => (f.skillId === skillId ? data.favorite : f)))
      }
      return data.favorite
    },
  }
}
