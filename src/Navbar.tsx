import React, { useEffect, useState } from "react";

interface NavbarProps {
  className?: string;
  activePath?: string;
}

function isLightTopPath(path: string) {
  const clean = path.replace(/\/+$/, "") || "/";
  return (
    clean === "/faqs-policies" ||
    clean === "/faq-policies" ||
    clean === "/faqs" ||
    clean === "/faq" ||
    clean === "/policies" ||
    clean === "/booking" ||
    clean === "/book" ||
    clean === "/book-now" ||
    clean === "/plan-your-visit"
  );
}

export default function Navbar({ className = "", activePath }: NavbarProps) {
  const [currentPath, setCurrentPath] = useState(() => {
    if (activePath) return activePath;
    if (typeof window !== "undefined") {
      return window.location.pathname.replace(/\/+$/, "") || "/";
    }
    return "/";
  });
  const [scrolled, setScrolled] = useState(false);
  const [overDarkSurface, setOverDarkSurface] = useState(() => {
    const initialPath =
      activePath ||
      (typeof window !== "undefined" ? window.location.pathname.replace(/\/+$/, "") || "/" : "/");
    return !isLightTopPath(initialPath);
  });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const p = window.location.pathname.replace(/\/+$/, "") || "/";
    const effectivePath = activePath || p;
    setCurrentPath(effectivePath);

    let rafId = 0;
    const evaluateNavbarSurface = () => {
      const y = window.scrollY || document.documentElement.scrollTop || 0;
      setScrolled(y > 16);

      const probeY = 30;
      const darkNodes = document.querySelectorAll<HTMLElement>(
        'header:not(.gvk-navbar-wrapper), footer.gvk-footer, .home-marquee-window, [class*="rgba(0,0,0,0.6"], [class*="rgba(0,0,0,0.7"]',
      );

      let matchedDark = false;
      for (let i = 0; i < darkNodes.length; i += 1) {
        const rect = darkNodes[i].getBoundingClientRect();
        if (rect.height > 0 && rect.top <= probeY && rect.bottom >= probeY) {
          matchedDark = true;
          break;
        }
      }
      setOverDarkSurface(matchedDark);
    };

    const onScrollOrResize = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(evaluateNavbarSurface);
    };

    const handleRouteSync = () => {
      const nextPath = activePath || window.location.pathname.replace(/\/+$/, "") || "/";
      setCurrentPath(nextPath);
      setMobileMenuOpen(false);
      requestAnimationFrame(() => {
        evaluateNavbarSurface();
        window.setTimeout(evaluateNavbarSurface, 60);
      });
    };

    evaluateNavbarSurface();
    const initTimer = window.setTimeout(evaluateNavbarSurface, 120);
    window.addEventListener("scroll", onScrollOrResize, { passive: true });
    window.addEventListener("resize", onScrollOrResize, { passive: true });
    window.addEventListener("gvk-routechange", handleRouteSync);
    window.addEventListener("popstate", handleRouteSync);

    return () => {
      window.clearTimeout(initTimer);
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScrollOrResize);
      window.removeEventListener("resize", onScrollOrResize);
      window.removeEventListener("gvk-routechange", handleRouteSync);
      window.removeEventListener("popstate", handleRouteSync);
    };
  }, [activePath]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    document.body.classList.add("gvk-drawer-open");
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.classList.remove("gvk-drawer-open");
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileMenuOpen]);

  const navLinks = [
    { label: "HOME", href: "/" },
    { label: "RESORT", href: "/resorts" },
    { label: "EXPERIENCES", href: "/experiences" },
    { label: "FACILITIES", href: "/facilities" },
    { label: "GALLERY", href: "/gallery" },
    { label: "PRICING", href: "/pricing" },
    { label: "CONTACT", href: "/contact" },
  ];

  const isCurrent = (href: string) => {
    if (href === "/") return currentPath === "" || currentPath === "/";
    return currentPath === href || currentPath.startsWith(href + "/");
  };

  const useDarkContrast = mobileMenuOpen || overDarkSurface;

  const navSurfaceClass = !scrolled && !mobileMenuOpen
    ? "bg-transparent border border-transparent shadow-none"
    : useDarkContrast
      ? "bg-[#20242b]/92 backdrop-blur-md shadow-[0_8px_24px_rgba(0,0,0,0.28)] border border-white/15"
      : "bg-[#fbf9f5]/95 backdrop-blur-md shadow-[0_8px_24px_rgba(32,36,43,0.12)] border border-[#20242b]/12";

  return (
    <header
      className={`gvk-navbar-wrapper fixed top-0 left-0 right-0 z-[10000] flex justify-center pointer-events-none transition-[padding] duration-300 ${
        scrolled && !mobileMenuOpen
          ? "pt-0 px-[10px] sm:px-[20px] lg:px-[var(--container-px)]"
          : "pt-[6px] sm:pt-[8px] md:pt-[10px] px-[10px] sm:px-[20px] lg:px-[var(--container-px)]"
      } ${className}`}
    >
      <nav
        aria-label="Main Navigation"
        className={`gvk-navbar-pill relative z-[10001] pointer-events-auto flex items-center justify-between gap-[8px] sm:gap-[12px] w-full max-w-[1480px] px-[12px] sm:px-[18px] xl:px-[24px] py-[5px] sm:py-[6px] transition-[background-color,border-color,box-shadow,border-radius] duration-300 ${
          scrolled && !mobileMenuOpen ? "rounded-b-[5px] rounded-t-none border-t-0" : "rounded-[5px]"
        } ${navSurfaceClass}`}
      >
        {/* Brand Logo - Official GVK Resorts Logo (Non-clickable, no border/line) */}
        <div
          className="gvk-navbar-logo flex items-center shrink-0 cursor-default select-none pointer-events-none no-underline py-[1px]"
          aria-label="GVK Resorts Logo"
        >
          <img
            src={
              useDarkContrast
                ? "https://ik.imagekit.io/shiva789/Resorts_website/assets/gvk-resorts-logo-white.png?updatedAt=1796280973635"
                : "https://ik.imagekit.io/shiva789/Resorts_website/assets/gvk-resorts-logo-color.png?updatedAt=1796280973663"
            }
            alt="GVK Resorts"
            className="h-[44px] sm:h-[46px] lg:h-[44px] xl:h-[50px] max-w-[215px] sm:max-w-none w-auto object-contain pointer-events-none select-none transition-opacity duration-200"
          />
        </div>

        {/* Center Desktop Navigation Links */}
        <div className="hidden lg:flex items-center gap-[12px] xl:gap-[26px] font-['Lora:Medium'] text-[11.5px] xl:text-[13.5px] tracking-[0.5px] uppercase">
          {navLinks.map((link) => {
            const active = isCurrent(link.href);
            const linkClass = useDarkContrast
              ? active
                ? "text-[#ffc881] font-semibold border-b-2 border-[#ffc881]"
                : "text-white/95 hover:text-[#ffc881]"
              : active
                ? "text-[#7c510a] font-semibold border-b-2 border-[#7c510a]"
                : "text-[#20242b] hover:text-[#7c510a]";
            return (
              <a
                key={link.href}
                href={link.href}
                className={`whitespace-nowrap transition-colors duration-200 py-[3px] no-underline ${linkClass}`}
              >
                {link.label}
              </a>
            );
          })}
        </div>

        {/* Action Button: Book Now */}
        <div className="flex items-center gap-[10px] sm:gap-[12px] shrink-0">
          <a
            href="/booking"
            className={`hidden sm:inline-flex items-center px-[20px] xl:px-[32px] rounded-[4px] gvk-button-52 border border-solid no-underline cursor-pointer shadow-md hover:shadow-lg transition-colors duration-200 group ${
              useDarkContrast
                ? "bg-white border-white"
                : "bg-[#20242b] hover:bg-[#7c510a] border-[#20242b] hover:border-[#7c510a]"
            }`}
          >
            <span
              className={`font-['Lora:Medium'] font-medium text-[13px] sm:text-[14px] whitespace-nowrap uppercase tracking-[0.5px] transition-colors ${
                useDarkContrast ? "text-[#20242b] group-hover:text-[#7c510a]" : "text-white"
              }`}
            >
              BOOK NOW →
            </span>
          </a>

          {/* Mobile Menu Toggle Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className={`lg:hidden relative flex items-center justify-center w-[40px] h-[40px] rounded-[5px] cursor-pointer border transition-colors ${
              useDarkContrast
                ? "bg-white/10 hover:bg-white/20 text-white border-white/25"
                : "bg-[#20242b]/8 hover:bg-[#20242b]/14 text-[#20242b] border-[#20242b]/20"
            }`}
            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileMenuOpen}
          >
            <span
              className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 block w-[18px] h-[2px] transition-transform duration-200 ${
                useDarkContrast ? "bg-white" : "bg-[#20242b]"
              } ${mobileMenuOpen ? "rotate-45" : "-translate-y-[6px]"}`}
            />
            <span
              className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 block w-[18px] h-[2px] transition-opacity duration-200 ${
                useDarkContrast ? "bg-white" : "bg-[#20242b]"
              } ${mobileMenuOpen ? "opacity-0" : "opacity-100"}`}
            />
            <span
              className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 block w-[18px] h-[2px] transition-transform duration-200 ${
                useDarkContrast ? "bg-white" : "bg-[#20242b]"
              } ${mobileMenuOpen ? "-rotate-45" : "translate-y-[4px]"}`}
            />
          </button>
        </div>
      </nav>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div
          className="pointer-events-auto fixed inset-0 top-0 bg-black/70 backdrop-blur-md z-[9999] flex flex-col items-center justify-start pt-[68px] sm:pt-[76px] pb-[24px] px-[16px] overflow-y-auto lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className="w-full max-w-[380px] bg-[#20242b] border border-white/15 rounded-[5px] p-[24px] flex flex-col gap-[12px] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {navLinks.map((link) => {
              const active = isCurrent(link.href);
              return (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`min-h-[44px] flex items-center text-[15px] font-['Lora:Medium'] tracking-[0.8px] uppercase py-[8px] border-b border-white/10 no-underline transition-colors ${
                    active ? "text-[#ffc881] font-semibold" : "text-white hover:text-[#ffc881]"
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
            <a
              href="/booking"
              onClick={() => setMobileMenuOpen(false)}
              className="mt-[8px] min-h-[48px] flex items-center justify-center bg-white text-[#20242b] hover:text-[#7c510a] text-center font-['Lora:Medium'] font-medium py-[12px] rounded-[4px] text-[14px] uppercase tracking-[1px] no-underline shadow-md transition-colors"
            >
              BOOK NOW →
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
