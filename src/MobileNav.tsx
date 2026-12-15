import React, { useState, useEffect } from "react"

export default function MobileNav() {
  const [isOpen, setIsOpen] = useState(false)
  const pathname = window.location.pathname.replace(/\/+$/, "") || "/"

  // Close drawer on escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false)
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [])

  // Prevent background scroll when drawer is open
  useEffect(() => {
    if (isOpen) {
      document.body.classList.add("gvk-drawer-open")
    } else {
      document.body.classList.remove("gvk-drawer-open")
    }
  }, [isOpen])

  const navLinks = [
    { label: "Home", href: "/" },
    { label: "Resort", href: "/resorts" },
    { label: "Experiences", href: "/experiences" },
    { label: "Facilities", href: "/facilities" },
    { label: "Gallery", href: "/gallery" },
    { label: "Pricing", href: "/pricing" },
    { label: "Contact", href: "/contact" },
    { label: "FAQs & Policies", href: "/faqs-policies" },
    { label: "Book Now", href: "/booking" },
  ]

  return (
    <div className="gvk-mobile-ui" aria-label="Mobile Navigation">
      {/* Top Mobile Bar */}
      <header className="gvk-mobile-header">
        <div className="gvk-mobile-brand select-none pointer-events-none cursor-default" aria-label="GVK Resorts">
          <img
            src="https://ik.imagekit.io/shiva789/Resorts_website/assets/gvk-resorts-logo-white.png?updatedAt=1796280973635"
            alt="GVK Resorts"
            className="h-[44px] w-auto object-contain pointer-events-none select-none"
          />
        </div>

        <div className="gvk-mobile-header-actions">
          <a href="/booking" className="gvk-mobile-book-pill">
            BOOK NOW
          </a>
          <button
            type="button"
            className="gvk-mobile-menu-btn"
            onClick={() => setIsOpen(!isOpen)}
            aria-expanded={isOpen}
            aria-label={
              isOpen ? "Close navigation menu" : "Open navigation menu"
            }
          >
            {isOpen ? (
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            ) : (
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            )}
          </button>
        </div>
      </header>

      {/* Backdrop overlay */}
      {isOpen && (
        <div
          className="gvk-mobile-backdrop"
          onClick={() => setIsOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Slide-out Menu Drawer */}
      <nav
        className={`gvk-mobile-drawer ${isOpen ? "is-open" : ""}`}
        aria-hidden={!isOpen}
      >
        <div className="gvk-mobile-drawer-inner">
          <div className="gvk-mobile-drawer-header">
            <div>
              <img
                src="https://ik.imagekit.io/shiva789/Resorts_website/assets/gvk-resorts-logo-white.png?updatedAt=1796280973635"
                alt="GVK Resorts"
                className="h-[44px] w-auto object-contain mb-[4px]"
              />
              <p className="gvk-drawer-tagline">PRIVATE LUXURY SANCTUARY</p>
            </div>
            <button
              type="button"
              className="gvk-drawer-close-btn"
              onClick={() => setIsOpen(false)}
              aria-label="Close menu"
            >
              ✕
            </button>
          </div>

          <ul className="gvk-mobile-nav-list">
            {navLinks.map((link) => {
              const isActive =
                pathname === link.href ||
                (link.href !== "/" && pathname.startsWith(link.href))
              return (
                <li key={link.href} className="gvk-mobile-nav-item">
                  <a
                    href={link.href}
                    className={`gvk-mobile-nav-link ${
                      isActive ? "is-active" : ""
                    }`}
                    onClick={() => setIsOpen(false)}
                  >
                    <span>{link.label}</span>
                    <span className="gvk-nav-arrow">→</span>
                  </a>
                </li>
              )
            })}
          </ul>

          <div className="gvk-mobile-drawer-footer">
            <p className="gvk-drawer-location">
              Survey No. 42/2, Warangal – Mulugu Road, Near Ghanpur, Warangal,
              Telangana — 506002
            </p>
            <div className="gvk-drawer-quick-links">
              <a href="tel:+916302848001" className="gvk-drawer-action-btn">
                <span>📞 Call Us</span>
              </a>
              <a
                href="https://maps.google.com/?q=GVK+Resorts+Warangal"
                target="_blank"
                rel="noreferrer"
                className="gvk-drawer-action-btn"
              >
                <span>📍 Directions</span>
              </a>
            </div>
          </div>
        </div>
      </nav>

      {/* Floating Bottom Quick Action Bar for Mobile Visitors */}
      <aside className="gvk-mobile-bottom-bar" aria-label="Quick Actions">
        <a
          href="tel:+916302848001"
          className="gvk-bottom-bar-action"
          aria-label="Call Resort"
        >
          <span className="gvk-action-icon">📞</span>
          <span className="gvk-action-text">Call</span>
        </a>
        <a
          href="/contact"
          className="gvk-bottom-bar-action"
          aria-label="Contact and Enquiry"
        >
          <span className="gvk-action-icon">💬</span>
          <span className="gvk-action-text">Enquiry</span>
        </a>
        <a
          href="https://maps.google.com/?q=GVK+Resorts+Warangal"
          target="_blank"
          rel="noreferrer"
          className="gvk-bottom-bar-action"
          aria-label="Get Directions"
        >
          <span className="gvk-action-icon">📍</span>
          <span className="gvk-action-text">Location</span>
        </a>
        <a href="/booking" className="gvk-bottom-bar-cta" aria-label="Book Your Stay">
          <span>Book Now</span>
        </a>
      </aside>
    </div>
  )
}
