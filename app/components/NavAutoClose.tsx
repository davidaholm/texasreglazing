'use client'

import {useEffect} from 'react'

/**
 * Closes header menus when a link inside them is clicked: the mobile menu (<details>) and the
 * desktop dropdown, which otherwise stays open from hover/focus while the new page loads.
 */
export default function NavAutoClose() {
  useEffect(() => {
    const header = document.querySelector<HTMLElement>('[data-site-header]')
    if (!header) return

    const onClick = (e: MouseEvent) => {
      const link = (e.target as HTMLElement).closest('a')
      if (!link || !header.contains(link)) return

      header.querySelectorAll('details[open]').forEach((d) => d.removeAttribute('open'))
      if (document.activeElement instanceof HTMLElement) document.activeElement.blur()

      // Hide the desktop dropdown until the pointer leaves it, so hover doesn't keep it open.
      const item = link.closest<HTMLElement>('[data-nav-item]')
      if (item) {
        item.dataset.closed = 'true'
        item.addEventListener('mouseleave', () => delete item.dataset.closed, {once: true})
      }
    }

    header.addEventListener('click', onClick)
    return () => header.removeEventListener('click', onClick)
  }, [])

  return null
}
