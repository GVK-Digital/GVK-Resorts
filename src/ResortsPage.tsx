import { useEffect, useRef } from "react";
import Footer from "./Footer";
import Navbar from "./Navbar";

const assetPathPrefix = "/assets";
const imgFrame10 = "https://ik.imagekit.io/shiva789/Resorts_website/assets/540bb.jpg?updatedAt=1796280967449";
const imgRectangle23 = "https://ik.imagekit.io/shiva789/Resorts_website/assets/efd23.jpg?updatedAt=1796280972069";
const imgRectangle24 = `${assetPathPrefix}/60a10.jpg`;
const imgRectangle40 = "https://ik.imagekit.io/shiva789/Resorts_website/assets/0f837.jpg?updatedAt=1796280966203";
const resortOrbitVideoSrc = "https://ik.imagekit.io/shiva789/Resorts_website/assets/resorts-drone-orbit.mp4?updatedAt=1796280980408";
const imgFrame = `${assetPathPrefix}/1fb09.svg`;
const imgFrame1 = `${assetPathPrefix}/72066.svg`;
const imgFrame2 = `${assetPathPrefix}/f50a1.svg`;
const imgFrame3 = `${assetPathPrefix}/677f9.svg`;

const resortPillars = [
  {
    title: "PRIVATE & PERSONAL",
    desc: "Enjoy the resort privately with your people, plans, and preferences.",
    icon: (
      <svg aria-hidden="true" className="size-[26px] shrink-0 text-[#7c510a]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" />
        <path d="m9 12 2 2 4-4" />
      </svg>
    ),
  },
  {
    title: "SPACE TO CONNECT",
    desc: "Every space encourages shared moments, conversations, celebrations,",
    icon: (
      <svg aria-hidden="true" className="size-[26px] shrink-0 text-[#7c510a]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="10" cy="7" r="4" />
        <path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    ),
  },
  {
    title: "DAY TO NIGHT",
    desc: "Enjoy recreation by day and comfortable overnight stays together.",
    icon: (
      <svg aria-hidden="true" className="size-[26px] shrink-0 text-[#7c510a]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" />
        <path d="M12 8v4l2.5 1.5" />
      </svg>
    ),
  },
];

const propertyStats = [
  { id: "538:1182", lines: ["TOTAL PROPERTY", "AREA"], value: "1,879.69 SQ. YDS." },
  { id: "538:1185", lines: ["SLEEPING", "SPACES"], value: "06 BEDROOMS" },
  { id: "538:1189", lines: ["OVERNIGHT", "CAPACITY"], value: "15–20 GUESTS" },
  { id: "538:1192", lines: ["RESORT", "TYPE"], value: "PRIVATE" },
];

const glanceFeatures = [
  {
    id: "538:1134",
    icon: imgFrame,
    title: "PRIVATE POOL",
    desc: "Enjoy refreshing pool time with complete privacy for your group.",
  },
  {
    id: "538:1141",
    icon: imgFrame1,
    title: "COMFORTABLE STAY",
    desc: "Relax overnight in comfortable spaces designed for quality time together.",
  },
  {
    id: "538:1149",
    icon: imgFrame2,
    title: "RECREATION",
    desc: "Keep everyone entertained with indoor games, water recreation, and activities.",
  },
  {
    id: "538:1158",
    icon: imgFrame3,
    title: "CELEBRATION SPACES",
    desc: "Bring everyone together across spacious lawns, stages, and gathering areas.",
  },
];

export default function ResortsPage() {
  const orbitVideoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const el = orbitVideoRef.current;
    if (!el) return;
    el.defaultMuted = true;
    el.muted = true;
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) {
      el.pause();
      return;
    }
    el.play().catch(() => {});
  }, []);

  return (
    <div className="resorts-page bg-[#f7f5ef] relative w-full flex flex-col" data-node-id="538:967" data-name="Resorts Page">
      <Navbar />

      {/* HERO */}
      <header
        className="relative w-full min-h-[560px] sm:min-h-[640px] lg:min-h-[820px] flex flex-col items-center justify-center overflow-hidden pt-[88px] sm:pt-[116px] lg:pt-[100px] pb-[56px] sm:pb-[48px] px-[var(--container-px)]"
        data-node-id="538:968"
      >
        <div aria-hidden className="absolute inset-0 pointer-events-none isolate">
          <img alt="" className="absolute inset-0 z-0 w-full h-full object-cover object-center" src={imgFrame10} fetchPriority="high" loading="eager" />
          <div
            className="absolute inset-0 z-[1] bg-[rgba(0,0,0,0.65)]"
            style={{
              background:
                "linear-gradient(180deg, rgba(0, 0, 0, 0.72) 0%, rgba(0, 0, 0, 0.6) 50%, rgba(0, 0, 0, 0.72) 100%)",
              transform: "translateZ(0)",
            }}
          />
        </div>

        <div className="relative z-10 flex flex-col gap-[20px] sm:gap-[24px] lg:gap-[32px] items-center justify-center text-center max-w-[900px] w-full mx-auto">
          <div className="flex flex-col items-center justify-center text-center text-white w-full gap-[8px]" data-node-id="538:969">
            <p className="gvk-type-eyebrow text-white/95 gvk-hero-anim-subtitle m-0" data-node-id="538:970">
              ABOUT GVK RESORTS
            </p>
            <h1 className="gvk-type-hero text-white gvk-hero-anim-title m-0" data-node-id="538:971">
              INSIDE GVK RESORTS
            </h1>
          </div>

          <p className="gvk-type-body-lg text-white/95 max-w-[680px] gvk-hero-anim-desc m-0" data-node-id="538:972">
            Explore the spaces, atmosphere, and experiences that make GVK Resorts a private destination in Warangal.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-[14px] sm:gap-[25px] gvk-hero-anim-btn" data-node-id="538:973">
            <a
              href="/booking"
              aria-label="Book your stay at GVK Resorts"
              className="bg-white border border-solid border-white flex items-center justify-center px-[26px] sm:px-[32px] rounded-[2px] no-underline cursor-pointer gvk-button-52 shadow-md hover:shadow-lg transition-all group"
              data-node-id="538:974"
            >
              <span className="font-['Lora:Medium'] font-medium text-[13px] sm:text-[14px] text-[#20242b] group-hover:text-[#7c510a] whitespace-nowrap transition-colors" data-node-id="538:975">
                BOOK YOUR STAY →
              </span>
            </a>
            <a
              href="/experiences"
              aria-label="Explore experiences at GVK Resorts"
              className="border border-solid border-white flex items-center justify-center px-[26px] sm:px-[32px] rounded-[2px] no-underline cursor-pointer gvk-button-52 gvk-btn-secondary-sweep"
              data-node-id="538:976"
            >
              <span className="font-['Lora:Medium'] font-medium text-[13px] sm:text-[14px] text-white whitespace-nowrap" data-node-id="538:977">
                EXPLORE →
              </span>
            </a>
          </div>
        </div>
      </header>

      {/* SECTION 1: ABOUT THE RESORT */}
      <section id="resort" className="gvk-container gvk-section-py" data-node-id="538:1105">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-[32px] lg:gap-[48px] xl:gap-[56px] items-center">
          <div className="lg:col-span-6 gvk-photo-zoom-wrap aspect-[660/540] max-w-[660px] max-h-[540px] mx-auto lg:mx-0 w-full overflow-hidden" data-node-id="538:1106">
            <img alt="GVK Resorts outdoor seating, garden, and pool at sunset" className="w-full h-full object-cover object-[50%_58%]" src={imgRectangle23} loading="eager" decoding="async" />
          </div>

          <div className="lg:col-span-6 flex flex-col gap-[24px] lg:gap-[32px] items-start w-full max-w-[600px]" data-node-id="538:1108">
            <div className="flex flex-col gap-[16px] items-start w-full" data-node-id="538:1109">
              <div className="flex flex-col gap-[10px] items-start w-full" data-node-id="538:1110">
                <p className="gvk-type-eyebrow text-[#7c510a] m-0" data-node-id="538:1111">
                  ABOUT THE RESORT
                </p>
                <h2
                  className="gvk-type-h2 text-[#20242b] m-0 [text-wrap:normal]"
                  data-node-id="538:1112"
                >
                  <span className="block xl:whitespace-nowrap">A PLACE MADE TO COME</span>
                  <span className="block">TOGETHER</span>
                </h2>
              </div>
              <p className="gvk-type-body text-[#4f5661] m-0 w-full" data-node-id="538:1113">
                GVK Resorts brings together comfortable stays, open spaces, recreation, and gathering areas in one private setting designed for families, friends, couples, and groups.
              </p>
            </div>

            <div className="flex flex-col gap-[16px] w-full" data-node-id="538:1114">
              {resortPillars.map((pillar) => (
                <div
                  key={pillar.title}
                  className="bg-white border border-[#d9dde3] border-solid flex items-center gap-[16px] min-h-[66px] px-[20px] py-[14px] rounded-[5px] w-full"
                >
                  {pillar.icon}
                  <div className="flex min-w-0 flex-1 flex-col gap-[2px]">
                    <p className="font-['Lora:Medium'] font-medium leading-[24px] text-[17px] sm:text-[18px] text-[#20242b] m-0">
                      {pillar.title}
                    </p>
                    <p className="font-['Lora:Regular'] font-normal leading-[20px] text-[14px] text-[#4f5661] m-0">
                      {pillar.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: THE PROPERTY & STATS */}
      <section id="experiences" className="gvk-container gvk-section-py" data-node-id="538:1171">
        <div className="flex flex-col gap-[36px] lg:gap-[48px] w-full">
          <div className="flex flex-col gap-[14px] items-center text-center max-w-[780px] mx-auto" data-node-id="538:1172">
            <div className="flex flex-col gap-[6px] items-center w-full" data-node-id="538:1173">
              <p className="gvk-type-eyebrow text-[#7c510a] m-0" data-node-id="538:1174">
                THE PROPERTY
              </p>
              <h2 className="gvk-type-h2 text-[#20242b] m-0" data-node-id="538:1175">
                GET TO KNOW GVK RESORTS
              </h2>
            </div>
            <p className="gvk-type-body-lg text-[#4f5661] m-0" data-node-id="538:1176">
              A private resort in Warangal, designed for stays, recreation, and memorable time together.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-[32px] lg:gap-[48px] items-center" data-node-id="538:1177">
            <div className="lg:col-span-6 flex flex-col gap-[28px] lg:gap-[36px] items-start" data-node-id="538:1178">
              <p className="gvk-type-body text-[#4f5661] m-0" data-node-id="538:1179">
                Located in Warangal, Telangana, GVK Resorts is a spacious private resort spread across 1,879.69 square yards. Designed for families, friends, couples, and groups to spend quality time together in a private setting. The property brings together comfortable guest rooms, open spaces, recreation, leisure, and gathering areas. Its convenient location makes it accessible from the city and surrounding areas. The resort is suited for day outings, overnight stays, celebrations, and group gatherings. More than a place to stay, GVK Resorts is a destination created for memorable moments together.
              </p>

              <div id="pricing" className="grid grid-cols-1 sm:grid-cols-2 gap-[16px] lg:gap-[24px] w-full text-center text-white" data-node-id="538:1180">
                {propertyStats.map((stat) => (
                  <div
                    key={stat.id}
                    className="bg-[#7c510a] flex flex-col gap-[14px] items-center justify-center px-[16px] py-[18px] rounded-[4px]"
                    data-node-id={stat.id}
                  >
                    <div className="font-['Lora:Medium'] font-medium text-[15px] sm:text-[16px] leading-[22px] uppercase">
                      {stat.lines.map((line) => (
                        <p key={line} className="m-0">{line}</p>
                      ))}
                    </div>
                    <p className="font-['Lora:Medium'] font-medium text-[22px] sm:text-[26px] leading-[1.2] m-0">
                      {stat.value}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6 gvk-photo-zoom-wrap aspect-[562/504] max-w-[640px] max-h-[520px] mx-auto lg:mx-0 lg:ml-auto w-full overflow-hidden" data-node-id="538:1195">
              <img alt="GVK Resorts villa and pool courtyard" className="w-full h-full object-cover object-[50%_42%]" src={imgRectangle40} loading="eager" decoding="async" />
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: THE RESORT AT A GLANCE */}
      <section id="facilities" className="gvk-container gvk-section-py" data-node-id="538:1127">
        <div className="flex flex-col gap-[36px] lg:gap-[52px] items-center">
          <div className="flex flex-col gap-[16px] items-center text-center w-full max-w-[1160px]" data-node-id="538:1128">
            <p className="gvk-type-eyebrow text-[#7c510a] m-0" data-node-id="538:1129">
              THE RESORT AT A GLANCE
            </p>
            <h2 className="gvk-type-h2 text-[#20242b] m-0 xl:whitespace-nowrap" data-node-id="538:1130">
              EVERYTHING YOU NEED, ALL IN ONE PLACE
            </h2>
            <p className="gvk-type-body-lg text-[#4f5661] m-0 max-w-[760px]" data-node-id="538:1131">
              Explore the spaces and features that come together to create the GVK Resorts experience.
            </p>
          </div>

          <div
            id="gallery"
            className="relative w-full overflow-hidden isolate bg-black"
            data-node-id="538:1132"
          >
            <video
              ref={orbitVideoRef}
              className="w-full h-auto block relative z-0"
              src={resortOrbitVideoSrc}
              poster={imgRectangle24}
              autoPlay
              loop
              muted
              playsInline
              preload="metadata"
              aria-label="Drone orbit tour of GVK Resorts"
            />
            <div
              aria-hidden
              className="absolute inset-0 z-[1] pointer-events-none"
              style={{
                backgroundColor: "rgba(0, 0, 0, 0.12)",
                transform: "translateZ(0)",
              }}
            />
          </div>

          <div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-y-[28px] lg:gap-y-0 lg:divide-x lg:divide-[#cfc6b6] w-full pt-[8px]"
            data-node-id="538:1133"
          >
            {glanceFeatures.map((feat) => (
              <div
                key={feat.id}
                className="flex flex-col gap-[10px] items-center text-center px-[16px] lg:px-[24px] py-[8px]"
                data-node-id={feat.id}
              >
                <div className="size-[30px] shrink-0">
                  <img alt="" className="w-full h-full object-contain" src={feat.icon} />
                </div>
                <p className="font-['Lora:Medium'] font-medium leading-[24px] text-[17px] sm:text-[18px] text-[#20242b] m-0">
                  {feat.title}
                </p>
                <p className="font-['Lora:Regular'] font-normal leading-[20px] text-[14px] text-[#4f5661] m-0 max-w-[26ch]">
                  {feat.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer dataNodeId="538:1196" id="contact" />
    </div>
  );
}
