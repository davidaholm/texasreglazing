'use client'

import {usePathname} from 'next/navigation'
import {useEffect, useRef} from 'react'

/**
 * Starts every new page at the top. Next.js keeps the scroll position when part of the new page
 * is already on screen, which lands visitors partway down, past the hero. Back and forward keep
 * the browser's own scroll restoration, and links to a #section are left alone.
 */
export default function ScrollToTop() {
  const pathname = usePathname()
  const first = useRef(true)
  const fromHistory = useRef(false)

  useEffect(() => {
    const onPop = () => {
      fromHistory.current = true
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    if (fromHistory.current) {
      fromHistory.current = false
      return
    }
    if (window.location.hash) return
    window.scrollTo({top: 0, left: 0, behavior: 'instant'})
  }, [pathname])

  return null
}
