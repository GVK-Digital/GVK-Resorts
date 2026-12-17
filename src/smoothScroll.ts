/**
 * Smooth scroll controller for GVK Resorts.
 * Relies on native hardware-accelerated 60/120Hz browser scrolling for mouse wheels, touchpads, and touch devices.
 * Eliminates input hijacking, wheel clamping, animation freezes, and trackpad drag.
 * Provides silky smooth programmatic glides for internal anchor navigation (<a href="#..."> and <a href="/page#...">).
 */

export function smoothScrollTo(destY: number) {
  try {
    window.scrollTo({
      top: Math.max(0, destY),
      behavior: 'smooth',
    })
  } catch {
    window.scrollTo(0, Math.max(0, destY))
  }
}

export function instantScrollToTop() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return
  const html = document.documentElement
  const body = document.body
  const prevHtmlBehavior = html.style.scrollBehavior
  const prevBodyBehavior = body ? body.style.scrollBehavior : ''
  html.style.scrollBehavior = 'auto'
  if (body) body.style.scrollBehavior = 'auto'
  try {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior })
  } catch {
    window.scrollTo(0, 0)
  }
  requestAnimationFrame(() => {
    try {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior })
    } catch {
      window.scrollTo(0, 0)
    }
    requestAnimationFrame(() => {
      html.style.scrollBehavior = prevHtmlBehavior || 'smooth'
      if (body) body.style.scrollBehavior = prevBodyBehavior || 'smooth'
    })
  })
}

export function scrollToHashTarget(hash: string, offset = 130) {
  if (!hash || hash.length <= 1) return
  const id = hash.startsWith('#') ? hash.slice(1) : hash
  const targetEl = document.getElementById(id) || document.querySelector(hash)
  if (!(targetEl instanceof HTMLElement)) return

  // 1. Immediately reveal target and all ancestor elements so transforms and opacity don't warp measurement
  let ancestor: HTMLElement | null = targetEl
  while (ancestor && ancestor !== document.body) {
    if (ancestor.classList.contains('gvk-motion-pending')) {
      ancestor.classList.remove('gvk-motion-pending')
      ancestor.classList.add('gvk-motion-visible')
    }
    ancestor = ancestor.parentElement
  }

  // 2. Measure true untransformed document top
  const rect = targetEl.getBoundingClientRect()
  const scrollY = window.scrollY || document.documentElement.scrollTop || 0
  const destY = Math.max(0, scrollY + rect.top - offset)

  // 3. Smoothly scroll to the target with offset for navbar clearance
  smoothScrollTo(destY)
}

export function initSmoothScroll() {
  if (typeof document === 'undefined') return

  // Ensure native wheel scrolling is 100% natural, responsive, and unclamped
  document.documentElement.style.scrollBehavior = 'smooth'
  if (document.body) {
    document.body.style.scrollBehavior = 'smooth'
  }

  // Handle deep-link hash on page load or route transition with floating header offset
  if (typeof window !== 'undefined' && window.location.hash) {
    const handleInitialHash = () => {
      if (window.location.hash) {
        scrollToHashTarget(window.location.hash, 130)
      }
    }
    // Multiple passes to account for initial paint, font rendering, and layout hydration
    requestAnimationFrame(() => {
      handleInitialHash()
      setTimeout(handleInitialHash, 100)
      setTimeout(handleInitialHash, 300)
      setTimeout(handleInitialHash, 600)
    })
  }

  // Intercept internal hash anchor clicks (<a href="#..."> or <a href="/current-page#...">) for smooth glides
  document.addEventListener('click', (e: MouseEvent) => {
    const anchor = (e.target as HTMLElement)?.closest?.('a')
    if (!anchor) return
    const href = anchor.getAttribute('href')
    if (!href) return

    // Case 1: Simple hash anchor <a href="#day-outing">
    if (href.startsWith('#') && href.length > 1) {
      e.preventDefault()
      scrollToHashTarget(href, 130)
      try {
        window.history.pushState(null, '', href)
      } catch {}
      return
    }

    // Case 2: Same-page path hash anchor <a href="/pricing#day-outing"> when already on /pricing
    try {
      const url = new URL(href, window.location.href)
      if (url.origin === window.location.origin && url.pathname === window.location.pathname && url.hash && url.hash.length > 1) {
        e.preventDefault()
        scrollToHashTarget(url.hash, 130)
        try {
          window.history.pushState(null, '', url.hash)
        } catch {}
      }
    } catch {}
  })
}
