import React from "react"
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
import AdminApp from "./admin/AdminApp"
import FloatingContact from "./FloatingContact"
import "./index.css"
import { initSmoothScroll } from "./smoothScroll"

const pathname = window.location.pathname.replace(/\/+$/, "")
const isAdminRoute = pathname === "/admin" || pathname.startsWith("/admin/")
if (!isAdminRoute) {
  initSmoothScroll()
}
const isResortsRoute = pathname === "/resorts"
const isExperiencesRoute = pathname === "/experiences"
const isFacilitiesRoute = pathname === "/facilities"
const isPricingRoute = pathname === "/pricing"
const isGalleryRoute = pathname === "/gallery"
const isContactRoute = pathname === "/contact"
const isFaqRoute =
  pathname === "/faqs-policies" ||
  pathname === "/faq-policies" ||
  pathname === "/faqs" ||
  pathname === "/faq" ||
  pathname === "/policies"
const isBookingRoute =
  pathname === "/booking" ||
  pathname === "/book" ||
  pathname === "/book-now" ||
  pathname === "/plan-your-visit"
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

document.body.classList.toggle("gvk-admin-route", isAdminRoute)
if (isAdminRoute) {
  document.documentElement.style.background = "#ffffff"
}
document.body.classList.toggle("gvk-resorts-route", isResortsRoute)
document.body.classList.toggle("gvk-experiences-route", isExperiencesRoute)
document.body.classList.toggle("gvk-facilities-route", isFacilitiesRoute)
document.body.classList.toggle("gvk-pricing-route", isPricingRoute)
document.body.classList.toggle("gvk-gallery-route", isGalleryRoute)
document.body.classList.toggle("gvk-contact-route", isContactRoute)
document.body.classList.toggle("gvk-faqs-policies-route", isFaqRoute)
document.body.classList.toggle("gvk-booking-route", isBookingRoute)

const App = isAdminRoute
  ? AdminApp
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

const appRoot = document.getElementById("root")!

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

const syncNavbarState = () => {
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
  const hero = appRoot.querySelector<HTMLElement>(`[data-node-id="${heroNodeId}"]`)
  if (!hero) return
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

if (!isAdminRoute && "IntersectionObserver" in window) {
  const isHeroElement = (element: HTMLElement): boolean => {
    const nodeId = element.dataset.nodeId || ""
    if (
      element.tagName === "HEADER" ||
      element.tagName === "MAIN" ||
      element.classList.contains("booking-page") ||
      nodeId === "538:3876" ||
      (isPricingRoute && (element.id === "pricing" || nodeId === "538:2941")) ||
      (isExperiencesRoute && (element.id === "experiences" || nodeId === "538:1497")) ||
      (isFacilitiesRoute && (element.id === "facilities" || nodeId === "538:1950")) ||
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

  const observeSection = (element: HTMLElement, index: number) => {
    if (isHeroElement(element)) return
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

  const observeGalleryCards = () => {
    if (!isGalleryRoute) return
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
    if (isGalleryRoute) {
      observeGalleryCards()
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
    const page = appRoot.firstElementChild as HTMLElement | null
    if (!page) return
    syncNavbarState()

    if (isAdminRoute || isBookingRoute) {
      return
    }

    let sectionIdx = 0
    Array.from(page.children).forEach((child) => {
      if (!(child instanceof HTMLElement)) return
      if (isHeroElement(child)) return
      observeSection(child, sectionIdx++)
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
    if (isExperiencesRoute) revealDirectionalRows("#experiences")
    if (isFacilitiesRoute) revealDirectionalRows("#facilities")

    if (isGalleryRoute) {
      page
        .querySelectorAll<HTMLElement>(
          "[data-node-id='538:2210'], [data-node-id='538:2220'], [data-node-id='538:2240']",
        )
        .forEach((el, idx) => {
          observeSection(el, idx)
        })
      observeGalleryCards()
    }

    if (isPricingRoute) {
      page
        .querySelectorAll<HTMLElement>(
          "#day-outing, #celebrations, #overnight, [data-node-id='538:3016'], [data-node-id='538:3034']",
        )
        .forEach((sec, idx) => {
          observeSection(sec, idx)
        })
      page
        .querySelectorAll<HTMLElement>(
          "[data-node-id='538:2952'] > div, [data-node-id='538:2977'] .grid > div, [data-node-id='538:3002'] > div, [data-node-id='538:3016'] .grid > div",
        )
        .forEach((card, idx) => {
          observeCard(card, idx, "gvk-pricing-card")
        })
    }

    if (isContactRoute) {
      page
        .querySelectorAll<HTMLElement>(
          "[data-node-id='538:3665'], #send-message, [data-node-id='538:3712']",
        )
        .forEach((sec, idx) => {
          observeSection(sec, idx)
        })
      page
        .querySelectorAll<HTMLElement>(
          "[data-node-id='538:3665'] .bg-white, [data-node-id='538:3672'], [data-node-id='538:3684']",
        )
        .forEach((card, idx) => {
          observeCard(card, idx, "gvk-contact-card")
        })
    }

    if (isResortsRoute) {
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

    if (isExperiencesRoute) {
      page
        .querySelectorAll<HTMLElement>("#experiences > div .bg-white")
        .forEach((card, idx) => {
          observeCard(card, idx, "gvk-experience-card")
        })
    }

    if (isFaqRoute) {
      page
        .querySelectorAll<HTMLElement>(
          "[data-node-id^='category-'], #faq-categories > div:last-child, [data-node-id='538:3290']",
        )
        .forEach((sec, idx) => {
          observeSection(sec, idx)
        })
      page
        .querySelectorAll<HTMLElement>("[data-node-id^='category-'] .bg-white")
        .forEach((card, idx) => {
          observeCard(card, idx, "gvk-card-reveal")
        })
    }

    pageSectionNodeIds.forEach((nodeId, index) => {
      const section = page.querySelector<HTMLElement>(`[data-node-id="${nodeId}"]`)
      if (section) observeSection(section, 20 + index)
    })

    if (isHomePage) {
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
      if (heading) observeSection(heading, 1)
      if (strip) observeSection(strip, 2)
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

  const sectionMountObserver = new MutationObserver(revealPageSections)
  sectionMountObserver.observe(appRoot, { childList: true, subtree: isGalleryRoute })
  requestAnimationFrame(revealPageSections)
  window.addEventListener(
    "pagehide",
    () => {
      revealObserver.disconnect()
      sectionMountObserver.disconnect()
    },
    { once: true },
  )
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)

if (!isAdminRoute) {
  const floatingRootEl = document.createElement("div")
  floatingRootEl.id = "floating-contact-root"
  document.body.appendChild(floatingRootEl)

  ReactDOM.createRoot(floatingRootEl).render(
    <React.StrictMode>
      <FloatingContact />
    </React.StrictMode>,
  )
}
