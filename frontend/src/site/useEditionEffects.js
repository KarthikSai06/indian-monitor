import { useEffect } from 'react'
import { toast } from '../components/liquid-glass/glass-toast'
import useStore from '../store/useStore'

const targets = '.edition-signin, .brief-play, .edition-shortcuts button, .edition-panorama button, .edition-pulse button, .edition-festival, .atlas-select, .edition-option, .focus-launch, .reader-tools button, .edition-actions button, .edition-desk'

export default function useEditionEffects(reduced) {
  useEffect(() => {
    return useStore.subscribe((next, before) => {
      if (next.bookmarks === before.bookmarks || !next.notifications) return
      const added = next.bookmarks[0]?.savedAt && !before.bookmarks.includes(next.bookmarks[0])
      if (added) toast.success('Saved to your bookmarks')
      else toast(next.bookmarks.length || before.bookmarks.length === 1 ? 'Bookmark removed' : 'Bookmarks cleared')
    })
  }, [])

  useEffect(() => {
    if (reduced) return
    const fine = matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)')
    let active
    let frame
    function clear() {
      cancelAnimationFrame(frame)
      if (!active) return
      active.classList.remove('living-reflection')
      for (const name of ['--shine-x','--shine-y','--pull-x','--pull-y']) active.style.removeProperty(name)
      active = null
    }
    function follow(e) {
      if (!fine.matches || e.pointerType !== 'mouse') return
      const target = e.target.closest(targets)
      if (target !== active) clear()
      if (!target) return
      active = target
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const rect = target.getBoundingClientRect()
        const x = (e.clientX - rect.left) / rect.width
        const y = (e.clientY - rect.top) / rect.height
        target.style.setProperty('--shine-x', x * 100 + '%')
        target.style.setProperty('--shine-y', y * 100 + '%')
        if (rect.width < 200) {
          target.style.setProperty('--pull-x', (x - .5) * 6 + 'px')
          target.style.setProperty('--pull-y', (y - .5) * 5 + 'px')
        }
        target.classList.add('living-reflection')
      })
    }
    document.addEventListener('pointermove', follow, { passive: true })
    document.addEventListener('pointerleave', clear)
    window.addEventListener('blur', clear)
    fine.addEventListener('change', clear)
    return () => {
      clear()
      document.removeEventListener('pointermove', follow)
      document.removeEventListener('pointerleave', clear)
      window.removeEventListener('blur', clear)
      fine.removeEventListener('change', clear)
    }
  }, [reduced])
}
