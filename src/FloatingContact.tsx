import React, { useEffect, useRef, useState } from "react";

export default function FloatingContact() {
  const [hoveredButton, setHoveredButton] = useState<string | null>(null);
  const [overDarkSurface, setOverDarkSurface] = useState(false);
  const callBtnRef = useRef<HTMLAnchorElement | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    let rafId = 0;
    const evaluateCallButtonSurface = () => {
      const btn = callBtnRef.current;
      if (!btn) return;
      const btnRect = btn.getBoundingClientRect();
      const probeX = btnRect.left + btnRect.width / 2;
      const probeY = btnRect.top + btnRect.height / 2;

      const darkNodes = document.querySelectorAll<HTMLElement>(
        'header:not(.gvk-navbar-wrapper), footer.gvk-footer, [class*="rgba(0,0,0,0.6"], [class*="rgba(0,0,0,0.7"], [class*="rgba(18,12,6"], [data-node-id="538:676"], [data-node-id="538:513"] > div, [data-node-id="538:1803"] > div, [data-node-id="538:2007"] > div, [data-node-id="538:2240"] > div, [data-node-id="538:3034"] > div, [data-node-id="538:3290"] > div, [data-node-id="538:3712"] > div',
      );

      let matchedDark = false;
      for (let i = 0; i < darkNodes.length; i += 1) {
        const rect = darkNodes[i].getBoundingClientRect();
        if (
          rect.width > 0 &&
          rect.height > 0 &&
          probeX >= rect.left &&
          probeX <= rect.right &&
          probeY >= rect.top &&
          probeY <= rect.bottom
        ) {
          matchedDark = true;
          break;
        }
      }
      setOverDarkSurface(matchedDark);
    };

    const scheduleCheck = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(evaluateCallButtonSurface);
    };

    evaluateCallButtonSurface();
    const timer = window.setTimeout(evaluateCallButtonSurface, 160);
    window.addEventListener("scroll", scheduleCheck, { passive: true });
    window.addEventListener("resize", scheduleCheck, { passive: true });

    return () => {
      window.clearTimeout(timer);
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", scheduleCheck);
      window.removeEventListener("resize", scheduleCheck);
    };
  }, []);

  const phoneNumber = "+916302848001";
  const displayPhone = "+91 63028 48001";
  const whatsappUrl = `https://wa.me/${phoneNumber.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
    "Hello GVK Resorts, I would like to enquire about resort booking and availability."
  )}`;

  return (
    <div
      className="fixed bottom-3 right-3 sm:bottom-6 sm:right-6 z-[9998] flex flex-col items-end gap-2 sm:gap-3 select-none pointer-events-auto"
      style={{
        fontFamily: "'Lora', Georgia, serif",
      }}
      aria-label="Quick Contact"
    >
      {/* WhatsApp Action Button */}
      <div className="relative flex items-center justify-end group">
        <span
          className={`hidden sm:block absolute right-[56px] top-1/2 -translate-y-1/2 px-3 py-1.5 rounded-[4px] bg-[#20242b] text-white text-[12px] font-medium tracking-wide shadow-lg whitespace-nowrap transition-all duration-200 pointer-events-none ${
            hoveredButton === "whatsapp"
              ? "opacity-100 translate-x-0"
              : "opacity-0 translate-x-2"
          }`}
        >
          Chat on WhatsApp
        </span>
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          onMouseEnter={() => setHoveredButton("whatsapp")}
          onMouseLeave={() => setHoveredButton(null)}
          aria-label="Chat on WhatsApp"
          className="w-[40px] h-[40px] sm:w-[48px] sm:h-[48px] rounded-full bg-[#25D366] hover:bg-[#20ba5a] text-white flex items-center justify-center shadow-[0_4px_16px_rgba(37,211,102,0.4)] transition-all duration-300 hover:scale-110 active:scale-95 focus:outline-none focus:ring-2 focus:ring-[#25D366] focus:ring-offset-2"
        >
          <svg
            className="w-[21px] h-[21px] sm:w-[25px] sm:h-[25px] fill-current"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" />
          </svg>
        </a>
      </div>

      {/* Direct Phone Call Action Button */}
      <div className="relative flex items-center justify-end group">
        <span
          className={`hidden sm:block absolute right-[56px] top-1/2 -translate-y-1/2 px-3 py-1.5 rounded-[4px] bg-[#20242b] text-white text-[12px] font-medium tracking-wide shadow-lg whitespace-nowrap transition-all duration-200 pointer-events-none ${
            hoveredButton === "call"
              ? "opacity-100 translate-x-0"
              : "opacity-0 translate-x-2"
          }`}
        >
          Call {displayPhone}
        </span>
        <a
          ref={callBtnRef}
          href={`tel:${phoneNumber}`}
          onMouseEnter={() => setHoveredButton("call")}
          onMouseLeave={() => setHoveredButton(null)}
          aria-label={`Call ${displayPhone}`}
          className={`w-[40px] h-[40px] sm:w-[48px] sm:h-[48px] rounded-full flex items-center justify-center transition-all duration-300 hover:scale-110 active:scale-95 focus:outline-none focus:ring-2 focus:ring-offset-2 ${
            overDarkSurface
              ? "bg-white text-[#20242b] hover:text-[#7C510A] border border-white/80 shadow-[0_4px_16px_rgba(0,0,0,0.35)] focus:ring-white"
              : "bg-[#20242b] hover:bg-[#7C510A] text-white shadow-[0_4px_16px_rgba(32,36,43,0.35)] hover:shadow-[0_4px_16px_rgba(124,81,10,0.4)] focus:ring-[#20242b]"
          }`}
        >
          <svg
            className="w-[18px] h-[18px] sm:w-[22px] sm:h-[22px]"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
          </svg>
        </a>
      </div>
    </div>
  );
}
