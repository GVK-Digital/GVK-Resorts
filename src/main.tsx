import React, { Suspense, useEffect, useState } from "react"
import ReactDOM from "react-dom/client"
import HomePage from "./App"
import ResortsPage from "./ResortsPage"
import ExperiencesPage from "./ExperiencesPage"
import FacilitiesPage from "./FacilitiesPage"
import PricingPage from "./PricingPage"
import ContactPage from "./ContactPage"
import GalleryPage from "./GalleryPage"
import FaqsPoliciesPage from "./FaqsPoliciesPage"
import BookingPage from "./BookingPage"
import FloatingContact from "./FloatingContact"
import { isAdminRoutePath } from "./admin/adminRoute"
import { initAdminPwa } from "./admin/adminPwa"
import { preloadInitialAdminSession } from "./admin/api"
import "./index.css"
import { initSmoothScroll, instantScrollToTop, scrollToHashTarget } from "./smoothScroll"

const loadAdminApp = () => import("./admin/AdminApp")
const AdminApp = React.lazy(loadAdminApp)

interface RouteMeta {
  cleanPath: string
  isAdminRoute: boolean
  isResortsRoute: boolean
  isExperiencesRoute: boolean
  isFacilitiesRoute: boolean
  isPricingRoute: boolean
  isGalleryRoute: boolean
  isContactRoute: boolean
  isFaqRoute: boolean
  isBookingRoute: boolean
  isHomePage: boolean
  heroNodeId: string
  pageSectionNodeIds: string[]
  PageComponent: React.ComponentType
}

function getRouteMeta(rawPathname: string): RouteMeta {
  const cleanPath = (rawPathname || "/").replace(/\/+$/, "") || "/"
  const isAdminRoute = isAdminRoutePath(cleanPath)
  const isResortsRoute = cleanPath === "/resorts"
  const isExperiencesRoute = cleanPath === "/experiences"
  const isFacilitiesRoute = cleanPath === "/facilities"
  const isPricingRoute = cleanPath === "/pricing"
  const isGalleryRoute = cleanPath === "/gallery"
  const isContactRoute = cleanPath === "/contact"
  const isFaqRoute =
    cleanPath === "/faqs-policies" ||
    cleanPath === "/faq-policies" ||
    cleanPath === "/faqs" ||
    cleanPath === "/faq" ||
    cleanPath === "/policies"
  const isBookingRoute =
    cleanPath === "/booking" ||
    cleanPath === "/book" ||
    cleanPath === "/book-now" ||
    cleanPath === "/plan-your-visit"
  const isHomePage =
    !isAdminRoute &&
    !isResortsRoute &&
    !isExperiencesRoute &&
    !isFacilitiesRoute &&
    !isPricingRoute &&
    !isGalleryRoute &&
    !isContactRoute &&
    !isFaqRoute &&
    !isBookingRoute

  const heroNodeId = isGalleryRoute
    ? "538:2172"
    : isResortsRoute
      ? "538:968"
      : isExperiencesRoute
        ? "538:1355"
        : isFacilitiesRoute
          ? "538:1813"
          : isPricingRoute
            ? "538:2807"
            : isContactRoute
              ? "538:3516"
              : isFaqRoute
                ? "538:3230"
                : "538:676"

  const pageSectionNodeIds = isAdminRoute || isBookingRoute
    ? []
    : isGalleryRoute
      ? ["538:2210", "538:2240"]
      : isResortsRoute
        ? ["538:1105", "538:1127", "538:1132", "538:1133", "538:1171"]
        : isExperiencesRoute
          ? ["538:1492", "538:1803"]
          : isFacilitiesRoute
            ? ["538:2007"]
            : isPricingRoute
              ? ["538:2942", "538:2965", "538:2990", "538:3016", "538:3034"]
              : isContactRoute
                ? ["538:3665", "538:3712"]
                : isFaqRoute
                  ? ["538:3290"]
                  : [
                      "538:242",
                      "538:263",
                      "538:270",
                      "538:309",
                      "538:362",
                      "538:399",
                      "538:439",
                      "538:453",
                      "538:513",
                    ]

  const PageComponent = isAdminRoute
    ? () => (
        <Suspense
          fallback={
            <div className="min-h-screen bg-white flex items-center justify-center font-sans text-[#737373] text-[14px]">
              Loading GVK Resorts Admin Console...
            </div>
          }
        >
          <AdminApp />
        </Suspense>
      )
    : isBookingRoute
      ? BookingPage
      : isGalleryRoute
        ? GalleryPage
        : isResortsRoute
          ? ResortsPage
          : isExperiencesRoute
            ? ExperiencesPage
            : isFacilitiesRoute
              ? FacilitiesPage
              : isPricingRoute
                ? PricingPage
                : isContactRoute
                  ? ContactPage
                  : isFaqRoute
                    ? FaqsPoliciesPage
                    : HomePage

  return {
    cleanPath,
    isAdminRoute,
    isResortsRoute,
    isExperiencesRoute,
    isFacilitiesRoute,
    isPricingRoute,
    isGalleryRoute,
    isContactRoute,
    isFaqRoute,
    isBookingRoute,
    isHomePage,
    heroNodeId,
    pageSectionNodeIds,
    PageComponent,
  }
}

function applyRouteBodyClasses(meta: RouteMeta) {
  document.body.classList.toggle("gvk-admin-route", meta.isAdminRoute)
  if (meta.isAdminRoute) {
    document.documentElement.style.background = "#ffffff"
  } else {
    document.documentElement.style.background = "#f7f5ef"
  }
  document.body.classList.toggle("gvk-resorts-route", meta.isResortsRoute)
  document.body.classList.toggle("gvk-experiences-route", meta.isExperiencesRoute)
  document.body.classList.toggle("gvk-facilities-route", meta.isFacilitiesRoute)
  document.body.classList.toggle("gvk-pricing-route", meta.isPricingRoute)
  document.body.classList.toggle("gvk-gallery-route", meta.isGalleryRoute)
  document.body.classList.toggle("gvk-contact-route", meta.isContactRoute)
  document.body.classList.toggle("gvk-faqs-policies-route", meta.isFaqRoute)
  document.body.classList.toggle("gvk-booking-route", meta.isBookingRoute)
  document.body.classList.remove("gvk-drawer-open")
}

let currentRouteMeta = getRouteMeta(window.location.pathname)
if (currentRouteMeta.isAdminRoute) {
  initAdminPwa()
  void loadAdminApp()
  void preloadInitialAdminSession()
} else {
  initSmoothScroll()
}
applyRouteBodyClasses(currentRouteMeta)

const appRoot = document.getElementById("root")!

const syncNavbarState = () => {
  if (currentRouteMeta.isAdminRoute) return
  const hero = appRoot.querySelector<HTMLElement>(`[data-node-id="${currentRouteMeta.heroNodeId}"]`)
  if (!hero) {
    document.body.classList.remove("gvk-nav-scrolled")
    return
  }
  document.body.classList.toggle(
    "gvk-nav-scrolled",
    hero.getBoundingClientRect().bottom <= 96,
  )
}

const updateResponsiveState = () => {
  const windowWidth = document.documentElement.clientWidth || window.innerWidth
  const isMobile = windowWidth < 640
  const isTablet = windowWidth >= 640 && windowWidth < 1024
  const isLaptop = windowWidth >= 1024 && windowWidth < 1440
  const isDesktop = windowWidth >= 1440

  document.body.classList.toggle("gvk-device-mobile", isMobile)
  document.body.classList.toggle("gvk-device-tablet", isTablet)
  document.body.classList.toggle("gvk-device-laptop", isLaptop)
  document.body.classList.toggle("gvk-device-desktop", isDesktop)

  syncNavbarState()
}

let navSyncPending = false
const throttledSyncNavbar = () => {
  if (navSyncPending) return
  navSyncPending = true
  requestAnimationFrame(() => {
    navSyncPending = false
    syncNavbarState()
  })
}
window.addEventListener("scroll", throttledSyncNavbar, { passive: true })
window.addEventListener("resize", updateResponsiveState, { passive: true })
window.addEventListener("orientationchange", updateResponsiveState, { passive: true })
updateResponsiveState()

if (!currentRouteMeta.isAdminRoute && "IntersectionObserver" in window) {
  const isHeroElement = (element: HTMLElement, meta: RouteMeta): boolean => {
    const nodeId = element.dataset.nodeId || ""
    if (
      element.tagName === "HEADER" ||
      element.tagName === "MAIN" ||
      element.classList.contains("booking-page") ||
      nodeId === "538:3876" ||
      (meta.isPricingRoute && (element.id === "pricing" || nodeId === "538:2941")) ||
      (meta.isExperiencesRoute && (element.id === "experiences" || nodeId === "538:1497")) ||
      (meta.isFacilitiesRoute && (element.id === "facilities" || nodeId === "538:1950")) ||
      element.classList.contains("gvk-navbar-wrapper") ||
      element.id === "floating-contact-root" ||
      element.classList.contains("home-marquee-window") ||
      nodeId === "546:281" ||
      nodeId === "538:676" ||
      nodeId === "538:804" ||
      nodeId === "538:968" ||
      nodeId === "538:978" ||
      nodeId === "538:1355" ||
      nodeId === "538:1365" ||
      nodeId === "538:1813" ||
      nodeId === "538:1823" ||
      nodeId === "538:2807" ||
      nodeId === "538:2814" ||
      nodeId === "538:3516" ||
      nodeId === "538:3517" ||
      nodeId === "538:2171" ||
      nodeId === "538:2172" ||
      nodeId === "538:2175" ||
      nodeId === "538:2200" ||
      nodeId === "538:3198" ||
      nodeId === "538:3199" ||
      nodeId === "538:3230"
    ) {
      return true
    }
    return false
  }

  let hasUserScrolled =
    (window.scrollY || document.documentElement.scrollTop || 0) > 8

  const revealObserver = new IntersectionObserver(
    (entries) => {
      if (!hasUserScrolled) return
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        const target = entry.target as HTMLElement
        target.classList.add("gvk-motion-visible")
        revealObserver.unobserve(target)
      }
    },
    { threshold: [0, 0.06], rootMargin: "0px 0px -60px 0px" },
  )

  const observedSections = new WeakSet<HTMLElement>()
  const observedDirectionalParts = new WeakSet<HTMLElement>()

  const observeAfterStartingPaint = (
    element: HTMLElement,
    observed: WeakSet<HTMLElement>,
  ) => {
    if (observed.has(element)) return
    observed.add(element)
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        if (element.isConnected && hasUserScrolled) {
          revealObserver.observe(element)
        }
      }),
    )
  }

  const observeSection = (element: HTMLElement, index: number, meta: RouteMeta) => {
    if (isHeroElement(element, meta)) return
    if (element.tagName === "FOOTER" || element.classList.contains("gvk-footer")) return
    if (!element.classList.contains("gvk-motion-pending")) {
      element.classList.add("gvk-motion-pending")
      element.style.setProperty(
        "--gvk-motion-delay",
        `${Math.min((index % 3) * 60, 180)}ms`,
      )
    }
    observeAfterStartingPaint(element, observedSections)
  }

  const observeGalleryCards = (meta: RouteMeta) => {
    if (!meta.isGalleryRoute) return
    const page = appRoot.firstElementChild as HTMLElement | null
    if (!page) return
    const galleryCards = page.querySelectorAll<HTMLElement>(
      "[data-gallery-card], [data-node-id^='538:222']",
    )
    galleryCards.forEach((card, index) => {
      if (card.dataset.nodeId === "538:2220") return
      if (card.classList.contains("gvk-motion-pending")) return
      card.classList.add("gvk-motion-pending", "gvk-gallery-card-reveal")
      card.style.setProperty("--gvk-motion-delay", `${(index % 3) * 75}ms`)
      observeAfterStartingPaint(card, observedSections)
    })
  }

  const attachRevealObservers = () => {
    document
      .querySelectorAll<HTMLElement>(
        ".gvk-motion-pending:not(.gvk-motion-visible), .gvk-directional-motion-part:not(.gvk-motion-visible)",
      )
      .forEach((el) => {
        if (el.isConnected) revealObserver.observe(el)
      })
  }

  const checkVisibleElements = () => {
    if (currentRouteMeta.isGalleryRoute) {
      observeGalleryCards(currentRouteMeta)
    }
    const scrollY = window.scrollY || document.documentElement.scrollTop || 0
    if (!hasUserScrolled && scrollY > 8) {
      hasUserScrolled = true
      attachRevealObservers()
    }
    if (!hasUserScrolled) return

    const vh = window.innerHeight || document.documentElement.clientHeight
    const scrollHeight =
      document.documentElement.scrollHeight || document.body.scrollHeight || 0
    const isNearBottom = scrollY + vh >= scrollHeight - 60

    const pendingElements = document.querySelectorAll<HTMLElement>(
      ".gvk-motion-pending:not(.gvk-motion-visible)",
    )
    pendingElements.forEach((el) => {
      const rect = el.getBoundingClientRect()
      if ((rect.top <= vh * 0.9 && rect.bottom >= -60) || isNearBottom) {
        el.classList.add("gvk-motion-visible")
        revealObserver.unobserve(el)
      }
    })

    const pendingDirectional = document.querySelectorAll<HTMLElement>(
      ".gvk-directional-motion-part:not(.gvk-motion-visible)",
    )
    pendingDirectional.forEach((el) => {
      const rect = el.getBoundingClientRect()
      if ((rect.top <= vh * 0.9 && rect.bottom >= -60) || isNearBottom) {
        el.classList.add("gvk-motion-visible")
        revealObserver.unobserve(el)
      }
    })
  }

  let scrollCheckPending = false
  const throttledCheckVisibleElements = () => {
    if (scrollCheckPending) return
    scrollCheckPending = true
    requestAnimationFrame(() => {
      scrollCheckPending = false
      checkVisibleElements()
    })
  }

  window.addEventListener("scroll", throttledCheckVisibleElements, { passive: true })
  window.addEventListener("resize", throttledCheckVisibleElements, { passive: true })

  const observeCard = (
    card: HTMLElement,
    index: number,
    cardClass: string = "gvk-card-reveal",
  ) => {
    if (card.classList.contains("gvk-motion-pending")) return
    card.classList.add("gvk-motion-pending", cardClass)
    card.style.setProperty("--gvk-motion-delay", `${(index % 4) * 85}ms`)
    observeAfterStartingPaint(card, observedSections)
  }

  const revealPageSections = () => {
    const meta = getRouteMeta(window.location.pathname)
    currentRouteMeta = meta
    const page = appRoot.firstElementChild as HTMLElement | null
    if (!page) return
    syncNavbarState()

    if (meta.isAdminRoute || meta.isBookingRoute) {
      return
    }

    let sectionIdx = 0
    Array.from(page.children).forEach((child) => {
      if (!(child instanceof HTMLElement)) return
      if (isHeroElement(child, meta)) return
      observeSection(child, sectionIdx++, meta)
    })

    const revealDirectionalRows = (listSelector: string) => {
      const list = page.querySelector<HTMLElement>(listSelector)
      list?.querySelectorAll<HTMLElement>(":scope > div").forEach((row, rowIndex) => {
        const rowParts = Array.from(row.children).filter(
          (child): child is HTMLElement => child instanceof HTMLElement,
        )
        const imagePart = rowParts.find(
          (part) => part.querySelector("img") || part.tagName === "IMG",
        )
        const textPart = rowParts.find((part) => part !== imagePart)
        if (!imagePart || !textPart) return
        const imageIsRight = rowParts.indexOf(imagePart) > rowParts.indexOf(textPart)
        const registerPart = (part: HTMLElement, entersFrom: "left" | "right") => {
          part.classList.add(
            "gvk-directional-motion-part",
            entersFrom === "left"
              ? "gvk-direction-from-left"
              : "gvk-direction-from-right",
          )
          part.style.setProperty(
            "--gvk-direction-delay",
            Math.min(rowIndex * 45, 180) + "ms",
          )
          observeAfterStartingPaint(part, observedDirectionalParts)
        }
        registerPart(imagePart, imageIsRight ? "right" : "left")
        registerPart(textPart, imageIsRight ? "left" : "right")
      })
    }
    if (meta.isExperiencesRoute) revealDirectionalRows("#experiences")
    if (meta.isFacilitiesRoute) revealDirectionalRows("#facilities")

    if (meta.isGalleryRoute) {
      page
        .querySelectorAll<HTMLElement>(
          "[data-node-id='538:2210'], [data-node-id='538:2220'], [data-node-id='538:2240']",
        )
        .forEach((el, idx) => {
          observeSection(el, idx, meta)
        })
      observeGalleryCards(meta)
    }

    if (meta.isPricingRoute) {
      page
        .querySelectorAll<HTMLElement>(
          "#day-outing, #celebrations, #overnight, [data-node-id='538:3016'], [data-node-id='538:3034']",
        )
        .forEach((sec, idx) => {
          observeSection(sec, idx, meta)
        })
      page
        .querySelectorAll<HTMLElement>(
          "[data-node-id='538:2952'] > div, [data-node-id='538:2977'] .grid > div, [data-node-id='538:3002'] > div, [data-node-id='538:3016'] .grid > div",
        )
        .forEach((card, idx) => {
          observeCard(card, idx, "gvk-pricing-card")
        })
    }

    if (meta.isContactRoute) {
      page
        .querySelectorAll<HTMLElement>(
          "[data-node-id='538:3665'], #send-message, [data-node-id='538:3712']",
        )
        .forEach((sec, idx) => {
          observeSection(sec, idx, meta)
        })
      page
        .querySelectorAll<HTMLElement>(
          "[data-node-id='538:3665'] .bg-white, [data-node-id='538:3672'], [data-node-id='538:3684']",
        )
        .forEach((card, idx) => {
          observeCard(card, idx, "gvk-contact-card")
        })
    }

    if (meta.isResortsRoute) {
      const registerDirectionalPair = (leftSel: string, rightSel: string, delayBase = 0) => {
        const left = page.querySelector<HTMLElement>(leftSel)
        const right = page.querySelector<HTMLElement>(rightSel)
        if (left) {
          left.classList.add("gvk-directional-motion-part", "gvk-direction-from-left")
          left.style.setProperty("--gvk-direction-delay", `${delayBase}ms`)
          observeAfterStartingPaint(left, observedDirectionalParts)
        }
        if (right) {
          right.classList.add("gvk-directional-motion-part", "gvk-direction-from-right")
          right.style.setProperty("--gvk-direction-delay", `${delayBase + 60}ms`)
          observeAfterStartingPaint(right, observedDirectionalParts)
        }
      }
      registerDirectionalPair("[data-node-id='538:1106']", "[data-node-id='538:1108']")
      registerDirectionalPair("[data-node-id='538:1178']", "[data-node-id='538:1195']")

      page
        .querySelectorAll<HTMLElement>(
          "[data-node-id='538:1114'] > div, [data-node-id='538:1171'] #pricing > div, [data-node-id='538:1132'], [data-node-id='538:1133'] > div",
        )
        .forEach((card, idx) => {
          observeCard(card, idx, "gvk-card-reveal")
        })
    }

    if (meta.isExperiencesRoute) {
      page
        .querySelectorAll<HTMLElement>("#experiences > div .bg-white")
        .forEach((card, idx) => {
          observeCard(card, idx, "gvk-experience-card")
        })
    }

    if (meta.isFaqRoute) {
      page
        .querySelectorAll<HTMLElement>(
          "[data-node-id^='category-'], #faq-categories > div:last-child, [data-node-id='538:3290']",
        )
        .forEach((sec, idx) => {
          observeSection(sec, idx, meta)
        })
      page
        .querySelectorAll<HTMLElement>("[data-node-id^='category-'] .bg-white")
        .forEach((card, idx) => {
          observeCard(card, idx, "gvk-card-reveal")
        })
    }

    meta.pageSectionNodeIds.forEach((nodeId, index) => {
      const section = page.querySelector<HTMLElement>(`[data-node-id="${nodeId}"]`)
      if (section) observeSection(section, 20 + index, meta)
    })

    if (meta.isHomePage) {
      const registerDirectionalHomePair = (leftSel: string, rightSel: string) => {
        const left = page.querySelector<HTMLElement>(leftSel)
        const right = page.querySelector<HTMLElement>(rightSel)
        if (left) {
          left.classList.add("gvk-directional-motion-part", "gvk-direction-from-left")
          observeAfterStartingPaint(left, observedDirectionalParts)
        }
        if (right) {
          right.classList.add("gvk-directional-motion-part", "gvk-direction-from-right")
          observeAfterStartingPaint(right, observedDirectionalParts)
        }
      }
      registerDirectionalHomePair("[data-node-id='538:264']", "[data-node-id='538:265']")
      registerDirectionalHomePair("[data-node-id='538:363']", "[data-node-id='538:398']")
      registerDirectionalHomePair("[data-node-id='538:454']", "[data-node-id='538:469']")

      const homeRevealGroups: Array<{ ids: string[]; cls: string }> = [
        { ids: ["538:247", "538:251", "538:255", "538:259"], cls: "gvk-card-reveal" },
        {
          ids: ["538:278", "538:283", "538:288", "538:294", "538:299", "538:304"],
          cls: "gvk-amenity-card",
        },
        {
          ids: ["538:318", "538:325", "538:332", "538:340", "538:347", "538:354"],
          cls: "gvk-facility-card",
        },
        { ids: ["538:370", "538:377", "538:384", "538:391"], cls: "gvk-card-reveal" },
        { ids: ["538:448", "538:449", "538:451"], cls: "gvk-gallery-card-reveal" },
      ]
      homeRevealGroups.forEach(({ ids, cls }) => {
        ids.forEach((nodeId, index) => {
          const card = page.querySelector<HTMLElement>(`[data-node-id="${nodeId}"]`)
          if (card) observeCard(card, index, cls)
        })
      })

      page
        .querySelectorAll<HTMLElement>("[data-node-id='538:405'] > div")
        .forEach((card, idx) => {
          observeCard(card, idx, "gvk-pricing-card")
        })

      const heading = page.querySelector<HTMLElement>('[data-node-id="538:433"]')
      const strip = page.querySelector<HTMLElement>('[data-node-id="538:815"]')
      if (heading) observeSection(heading, 1, meta)
      if (strip) observeSection(strip, 2, meta)
      page
        .querySelectorAll<HTMLElement>("[data-node-id='538:815'] > div")
        .forEach((card, idx) => {
          observeCard(card, idx, "gvk-home-guest-card")
        })
    }

    if ((window.scrollY || document.documentElement.scrollTop || 0) > 8 || window.location.hash) {
      requestAnimationFrame(checkVisibleElements)
      window.setTimeout(checkVisibleElements, 140)
    }
  }

  const resetScrollMotionForRoute = () => {
    hasUserScrolled = (window.scrollY || document.documentElement.scrollTop || 0) > 8
    requestAnimationFrame(() => {
      revealPageSections()
    })
  }

  const sectionMountObserver = new MutationObserver(revealPageSections)
  sectionMountObserver.observe(appRoot, { childList: true, subtree: true })
  requestAnimationFrame(revealPageSections)
  window.addEventListener("gvk-routechange", resetScrollMotionForRoute)
  window.addEventListener("popstate", resetScrollMotionForRoute)
  window.addEventListener(
    "pagehide",
    () => {
      revealObserver.disconnect()
      sectionMountObserver.disconnect()
      window.removeEventListener("gvk-routechange", resetScrollMotionForRoute)
      window.removeEventListener("popstate", resetScrollMotionForRoute)
    },
    { once: true },
  )
}

function SpaApp() {
  const [routeUrl, setRouteUrl] = useState(() => `${window.location.pathname}${window.location.search}`)

  useEffect(() => {
    const syncRoute = () => {
      const nextUrl = `${window.location.pathname}${window.location.search}`
      const meta = getRouteMeta(window.location.pathname)
      currentRouteMeta = meta
      applyRouteBodyClasses(meta)
      setRouteUrl(nextUrl)
    }

    const handleDocumentClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return
      }
      const anchor = (e.target as HTMLElement | null)?.closest?.("a")
      if (!anchor) return
      if (anchor.target && anchor.target !== "_self") return
      if (anchor.hasAttribute("download")) return

      const rawHref = anchor.getAttribute("href")
      if (!rawHref || rawHref.startsWith("#") || rawHref.startsWith("mailto:") || rawHref.startsWith("tel:") || rawHref.startsWith("javascript:")) {
        return
      }

      let target: URL
      try {
        target = new URL(rawHref, window.location.href)
      } catch {
        return
      }

      if (target.origin !== window.location.origin) return

      const curMeta = getRouteMeta(window.location.pathname)
      const nextMeta = getRouteMeta(target.pathname)
      if (curMeta.isAdminRoute || nextMeta.isAdminRoute) return

      // Same-page hash links are handled smoothly by smoothScroll.ts
      if (target.pathname === window.location.pathname && target.search === window.location.search && target.hash) {
        return
      }

      e.preventDefault()

      // Clicking current route link without hash cleanly returns to top
      if (target.pathname === window.location.pathname && target.search === window.location.search && !target.hash) {
        instantScrollToTop()
        return
      }

      window.history.pushState(null, "", `${target.pathname}${target.search}${target.hash}`)
      currentRouteMeta = nextMeta
      applyRouteBodyClasses(nextMeta)
      setRouteUrl(`${target.pathname}${target.search}`)

      if (!target.hash) {
        instantScrollToTop()
      }

      window.dispatchEvent(new CustomEvent("gvk-routechange", { detail: { pathname: target.pathname } }))

      if (target.hash) {
        requestAnimationFrame(() => {
          scrollToHashTarget(target.hash, 130)
          window.setTimeout(() => scrollToHashTarget(target.hash, 130), 120)
        })
      }
    }

    // Gently pre-warm booking config on hover/focus of Book Now links
    let warmStarted = false
    const warmBookingBackend = () => {
      if (warmStarted) return
      warmStarted = true
      void fetch("/api/payment/config", { cache: "no-store" }).catch(() => {})
    }
    const handlePointerHint = (e: Event) => {
      const anchor = (e.target as HTMLElement | null)?.closest?.('a[href^="/booking"], a[href="/book"]')
      if (anchor) warmBookingBackend()
    }

    window.addEventListener("popstate", syncRoute)
    document.addEventListener("click", handleDocumentClick)
    document.addEventListener("pointerenter", handlePointerHint, true)
    document.addEventListener("focusin", handlePointerHint, true)

    return () => {
      window.removeEventListener("popstate", syncRoute)
      document.removeEventListener("click", handleDocumentClick)
      document.removeEventListener("pointerenter", handlePointerHint, true)
      document.removeEventListener("focusin", handlePointerHint, true)
    }
  }, [])

  const activeMeta = getRouteMeta(routeUrl.split("?")[0] || "/")
  const PageComponent = activeMeta.PageComponent
  return <PageComponent key={activeMeta.cleanPath} />
}

ReactDOM.createRoot(appRoot).render(
  <React.StrictMode>
    <SpaApp />
  </React.StrictMode>,
)

if (!currentRouteMeta.isAdminRoute) {
  const floatingRootEl = document.createElement("div")
  floatingRootEl.id = "floating-contact-root"
  document.body.appendChild(floatingRootEl)

  ReactDOM.createRoot(floatingRootEl).render(
    <React.StrictMode>
      <FloatingContact />
    </React.StrictMode>,
  )
}
