import { useEffect, useRef } from 'react'
import type { Skill } from '../hooks/useSkills'

interface ContextMenuProps {
  x: number
  y: number
  skill: Skill
  favorited: boolean
  onClose: () => void
  onView: (skill: Skill) => void
  onEdit: (skill: Skill) => void
  onFavorite: (skill: Skill) => void
  onCopyPath: (skill: Skill) => void
}

export function ContextMenu({ x, y, skill, favorited, onClose, onView, onEdit, onFavorite, onCopyPath }: ContextMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose()
      }
    }
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleEsc)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleEsc)
    }
  }, [onClose])

  // Adjust position to keep menu in viewport
  const style: React.CSSProperties = {
    position: 'fixed',
    left: Math.min(x, window.innerWidth - 200),
    top: Math.min(y, window.innerHeight - 250),
    zIndex: 1000,
  }

  return (
    <div
      ref={menuRef}
      style={style}
      className="bg-slate-900 border border-slate-700 rounded-lg shadow-xl py-1 min-w-[160px] text-sm"
      onClick={(e) => e.stopPropagation()}
    >
      <button
        onClick={() => { onView(skill); onClose() }}
        className="w-full px-4 py-2 text-left text-slate-200 hover:bg-slate-800 flex items-center gap-2"
      >
        <span>📋</span> 查看详情
      </button>
      <button
        onClick={() => { onEdit(skill); onClose() }}
        className="w-full px-4 py-2 text-left text-slate-200 hover:bg-slate-800 flex items-center gap-2"
      >
        <span>✏️</span> 编辑
      </button>
      <button
        onClick={() => { onFavorite(skill); onClose() }}
        className="w-full px-4 py-2 text-left hover:bg-slate-800 flex items-center gap-2"
      >
        <span>{favorited ? '⭐' : '☆'}</span> {favorited ? '取消收藏' : '添加收藏'}
      </button>
      <div className="h-px bg-slate-700 my-1" />
      <button
        onClick={() => { navigator.clipboard.writeText(skill.path); onClose() }}
        className="w-full px-4 py-2 text-left text-slate-200 hover:bg-slate-800 flex items-center gap-2"
      >
        <span>📎</span> 复制路径
      </button>
      <button
        onClick={() => { navigator.clipboard.writeText(skill.name); onClose() }}
        className="w-full px-4 py-2 text-left text-slate-200 hover:bg-slate-800 flex items-center gap-2"
      >
        <span>📋</span> 复制名称
      </button>
    </div>
  )
}
