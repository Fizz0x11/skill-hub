import { useState, useRef, useCallback } from 'react'
import { SkillCard } from './SkillCard'
import type { Skill, Favorite } from '../hooks/useSkills'

interface MyCardsViewProps {
  favorites: Favorite[]
  allSkills: Skill[]
  favoriteIds: Set<string>
  onFavoriteToggle: (skill: Skill) => void
  onUpdateFavorite: (skillId: string, updates: { customTags?: string[]; notes?: string; coverFile?: File; usageTips?: string }) => void
  onSkillClick: (skill: Skill) => void
}

export function MyCardsView({ favorites, allSkills, favoriteIds, onFavoriteToggle, onUpdateFavorite, onSkillClick }: MyCardsViewProps) {
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editTags, setEditTags] = useState('')
  const [editNotes, setEditNotes] = useState('')
  const [editUsageTips, setEditUsageTips] = useState('')
  const [dragOverId, setDragOverId] = useState<string | null>(null)
  const [uploadingCover, setUploadingCover] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const favSkills = favorites
    .map((f) => ({
      skill: allSkills.find((s) => s.id === f.skillId),
      fav: f,
    }))
    .filter((item): item is { skill: Skill; fav: Favorite } => !!item.skill)
    .sort((a, b) => a.fav.order - b.fav.order)

  const startEdit = (skillId: string) => {
    const fav = favorites.find((f) => f.skillId === skillId)
    if (!fav) return
    setEditingId(skillId)
    setEditTags(fav.customTags.join(', '))
    setEditNotes(fav.notes)
    setEditUsageTips(fav.usageTips || '')
  }

  const saveEdit = async (skillId: string) => {
    const tags = editTags.split(',').map((t) => t.trim()).filter(Boolean)
    await onUpdateFavorite(skillId, { customTags: tags, notes: editNotes, usageTips: editUsageTips })
    setEditingId(null)
  }

  const uploadCover = async (skillId: string, file: File) => {
    setUploadingCover(skillId)
    try {
      const formData = new FormData()
      formData.append('file', file)
      const res = await fetch(`/api/covers/${skillId}`, {
        method: 'POST',
        body: formData,
      })
      const data = await res.json()
      if (data.ok) {
        // Trigger parent refresh
        const fav = favorites.find((f) => f.skillId === skillId)
        if (fav) {
          await onUpdateFavorite(skillId, { customTags: fav.customTags, notes: fav.notes })
        }
      }
    } finally {
      setUploadingCover(null)
    }
  }

  const handleDrop = useCallback(async (e: React.DragEvent, skillId: string) => {
    e.preventDefault()
    setDragOverId(null)
    const file = e.dataTransfer.files[0]
    if (file && file.type.startsWith('image/')) {
      await uploadCover(skillId, file)
    }
  }, [favorites, onUpdateFavorite])

  const handlePaste = useCallback(async (e: ReactClipboardEvent, skillId: string) => {
    const items = e.clipboardData?.items
    if (!items) return
    for (const item of items) {
      if (item.type.startsWith('image/')) {
        const file = item.getAsFile()
        if (file) {
          await uploadCover(skillId, file)
          break
        }
      }
    }
  }, [favorites, onUpdateFavorite])

  if (favSkills.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="text-4xl mb-3">⭐</div>
          <p className="text-slate-300 mb-1">还没有收藏任何 Skill</p>
          <p className="text-sm text-slate-500">在 Skills 列表中点击 ☆ 即可收藏</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-200">
          ⭐ 我的卡片 ({favSkills.length})
        </h2>
        <div className="flex gap-2 text-xs text-slate-500">
          <span>拖拽/粘贴图片上传封面</span>
          <span>·</span>
          <span>☆ 收藏</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
        {favSkills.map(({ skill, fav }) => (
          <div key={skill.id} className="relative">
            {editingId === skill.id ? (
              <div className="rounded-xl border border-indigo-500/50 bg-slate-800/80 p-4 space-y-3">
                <div className="text-sm font-medium text-slate-200">编辑 {skill.name}</div>

                {/* Cover drop zone */}
                <div>
                  <label className="text-xs text-slate-400 block mb-1">封面图 (拖拽/粘贴)</label>
                  <div
                    onDragOver={(e) => { e.preventDefault(); setDragOverId(skill.id) }}
                    onDragLeave={() => setDragOverId(null)}
                    onDrop={(e) => handleDrop(e, skill.id)}
                    onPaste={(e) => handlePaste(e, skill.id)}
                    className={`h-24 rounded-lg border-2 border-dashed flex items-center justify-center transition-colors ${
                      dragOverId === skill.id
                        ? 'border-indigo-500 bg-indigo-500/10'
                        : 'border-slate-600 bg-slate-900/50 hover:border-slate-500'
                    }`}
                  >
                    {uploadingCover === skill.id ? (
                      <span className="text-indigo-400 text-sm">上传中...</span>
                    ) : fav.coverPath ? (
                      <img src={fav.coverPath} alt="" className="h-full object-contain" />
                    ) : (
                      <span className="text-slate-500 text-xs">拖拽图片到这里 · 或粘贴截图</span>
                    )}
                  </div>
                </div>

                {/* Tags */}
                <div>
                  <label className="text-xs text-slate-400 block mb-1">分类标签 (逗号分隔)</label>
                  <input
                    type="text"
                    value={editTags}
                    onChange={(e) => setEditTags(e.target.value)}
                    className="w-full px-3 py-1.5 rounded bg-slate-900 border border-slate-700 text-sm text-slate-200"
                    placeholder="黑客, 日志分析, Agent"
                  />
                </div>

                {/* Usage tips */}
                <div>
                  <label className="text-xs text-slate-400 block mb-1">使用说明 (提示词模板)</label>
                  <textarea
                    value={editUsageTips}
                    onChange={(e) => setEditUsageTips(e.target.value)}
                    className="w-full px-3 py-1.5 rounded bg-slate-900 border border-slate-700 text-sm text-slate-200 resize-none"
                    rows={3}
                    placeholder="常用的提示词模板、使用场景..."
                  />
                </div>

                {/* Notes */}
                <div>
                  <label className="text-xs text-slate-400 block mb-1">备注</label>
                  <textarea
                    value={editNotes}
                    onChange={(e) => setEditNotes(e.target.value)}
                    className="w-full px-3 py-1.5 rounded bg-slate-900 border border-slate-700 text-sm text-slate-200 resize-none"
                    rows={2}
                    placeholder="我的使用场景..."
                  />
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    onClick={() => saveEdit(skill.id)}
                    className="px-3 py-1 bg-indigo-600 hover:bg-indigo-500 rounded text-xs text-white"
                  >
                    保存
                  </button>
                  <button
                    onClick={() => setEditingId(null)}
                    className="px-3 py-1 bg-slate-700 hover:bg-slate-600 rounded text-xs text-slate-300"
                  >
                    取消
                  </button>
                </div>
              </div>
            ) : (
              <SkillCard
                skill={skill}
                favorited={true}
                onFavoriteToggle={onFavoriteToggle}
                onClick={() => onSkillClick(skill)}
                showCover
              />
            )}
            {!editingId && (
              <button
                onClick={() => startEdit(skill.id)}
                className="absolute top-2 right-2 px-2 py-1 rounded bg-slate-800/80 hover:bg-slate-700 text-xs text-slate-400 hover:text-slate-200"
                title="编辑标签/封面/使用说明"
              >
                ✏️
              </button>
            )}
            {fav.customTags.length > 0 && !editingId && (
              <div className="flex flex-wrap gap-1 mt-2 px-1">
                {fav.customTags.map((tag) => (
                  <span key={tag} className="px-2 py-0.5 rounded text-xs bg-yellow-500/20 text-yellow-300">{tag}</span>
                ))}
              </div>
            )}
            {fav.usageTips && !editingId && (
              <div className="mt-2 px-1">
                <p className="text-xs text-slate-400 italic line-clamp-2">{fav.usageTips}</p>
              </div>
            )}
            {fav.notes && !editingId && !fav.usageTips && (
              <p className="text-xs text-slate-500 mt-2 px-1 line-clamp-2">{fav.notes}</p>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
