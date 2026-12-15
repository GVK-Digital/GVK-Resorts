import Footer from "./Footer";
import Navbar from "./Navbar";
import { Check, Users, Clock, Sparkles } from "lucide-react";

const assetPathPrefix = "/assets";
const imgFrame10 = "https://ik.imagekit.io/shiva789/Resorts_website/assets/ee01a.jpg?updatedAt=1796280971980";
const imgRectangle40 = "https://ik.imagekit.io/shiva789/Resorts_website/assets/experience-day-outing.jpg?updatedAt=1796280972142";
const imgRectangle41 = "https://ik.imagekit.io/shiva789/Resorts_website/assets/experience-friends-groups.jpg?updatedAt=1796280972752";
const imgRectangle42 = "https://ik.imagekit.io/shiva789/Resorts_website/assets/experience-couples.jpg?updatedAt=1796280972012";
const imgRectangle43 = "https://ik.imagekit.io/shiva789/Resorts_website/assets/experience-celebrations.jpg?updatedAt=1796280972060";
const imgRectangle44 = "https://ik.imagekit.io/shiva789/Resorts_website/assets/e8d6d.jpg?updatedAt=1796280972077";
const imgRectangle45 = "https://ik.imagekit.io/shiva789/Resorts_website/assets/experience-family-gatherings.jpg?updatedAt=1796280972254";
const imgFrame125 = "https://ik.imagekit.io/shiva789/Resorts_website/assets/a2e9e.jpg?updatedAt=1796280967223";

interface ExperienceBlock {
  id: string;
  nodeId: string;
  eyebrow: string;
  title: string;
  description: string;
  whatYouGet: string[];
  idealFor: string;
  duration: string;
  keyDifference: string;
  ctaLabel: string;
  ctaAria: string;
  ctaHref: string;
  img: string;
  imgClass?: string;
  imageRightOnDesktop: boolean;
}

const experienceList: ExperienceBlock[] = [
  {
    id: "day-outing",
    nodeId: "538:1498",
    eyebrow: "01 — DAY OUTING",
    title: "A DAY TO RELAX, PLAY & CONNECT",
    description:
      "Enjoy a private day at GVK Resorts with family, friends, or your group. Make the most of the pool, recreation, games, and open spaces while spending quality time together.",
    whatYouGet: [
      "Private resort access",
      "Swimming pool",
      "Water slide & pool recreation",
      "Indoor games",
      "Kids' recreation space",
      "Outdoor leisure areas",
      "Event lawn & stage",
      "Dining & hall spaces",
    ],
    idealFor: "Families · Friends · Groups · Day Trips",
    duration: "Full Day · Morning to Evening",
    keyDifference: "Private Resort · No Overnight Stay",
    ctaLabel: "Plan Your Day Outing →",
    ctaAria: "Plan your day outing at GVK Resorts",
    ctaHref: "/booking?experience=day-outing",
    img: imgRectangle40,
    imageRightOnDesktop: true,
  },
  {
    id: "friends-and-groups",
    nodeId: "538:1523",
    eyebrow: "02 — FRIENDS & GROUPS",
    title: "TIME TO HAVE FUN TOGETHER",
    description:
      "Bring your friends or group together for a private resort experience filled with recreation, pool time, games, and relaxed moments away from the usual routine.",
    whatYouGet: [
      "Private resort access",
      "Swimming pool",
      "Water slide & recreation",
      "Indoor games",
      "Group leisure spaces",
      "Outdoor seating areas",
      "Event lawn & stage",
      "Dining & hall spaces",
    ],
    idealFor: "Friends · Peer Groups · Large Groups",
    duration: "Full Day · Overnight Options",
    keyDifference: "Group Recreation · Shared Experiences",
    ctaLabel: "Plan Your Group Outing →",
    ctaAria: "Plan your group outing at GVK Resorts",
    ctaHref: "/booking?experience=day-outing",
    img: imgRectangle41,
    imageRightOnDesktop: false,
  },
  {
    id: "couple-moments",
    nodeId: "538:1548",
    eyebrow: "03 — COUPLE MOMENTS",
    title: "MAKE TIME FOR EACH OTHER",
    description:
      "Enjoy meaningful time together in a private resort setting, with comfortable spaces, peaceful surroundings, and opportunities to relax and reconnect.",
    whatYouGet: [
      "Private resort setting",
      "Swimming pool",
      "Comfortable leisure spaces",
      "Outdoor surroundings",
      "Indoor recreation",
      "Relaxed private time",
      "Dining & hall spaces",
      "Overnight stay options",
    ],
    idealFor: "Couples · Private Time · Relaxed Outings",
    duration: "Day Outing · Overnight Stay",
    keyDifference: "Privacy · Quality Time Together",
    ctaLabel: "Plan Your Couple Experience →",
    ctaAria: "Plan your couple experience at GVK Resorts",
    ctaHref: "/booking?experience=overnight-stay",
    img: imgRectangle42,
    imageRightOnDesktop: true,
  },
  {
    id: "celebrations",
    nodeId: "538:1573",
    eyebrow: "04 — BIRTHDAYS & CELEBRATIONS",
    title: "MAKE YOUR SPECIAL DAY MEMORABLE",
    description:
      "Celebrate birthdays and special occasions in a private resort setting with spacious gathering areas, recreation, and room to enjoy the occasion with your guests.",
    whatYouGet: [
      "Private celebration setting",
      "Event lawn",
      "Stage",
      "Swimming pool",
      "Indoor games",
      "Outdoor gathering spaces",
      "Dining & hall spaces",
      "Leisure areas",
      "Sound system",
    ],
    idealFor: "Birthdays · Celebrations · Special Occasions",
    duration: "Full Day · Celebration Access",
    keyDifference: "Private Space · Special Celebrations",
    ctaLabel: "Plan Your Celebration →",
    ctaAria: "Plan your celebration at GVK Resorts",
    ctaHref: "/booking?experience=celebrations",
    img: imgRectangle43,
    imgClass: "object-cover object-bottom",
    imageRightOnDesktop: false,
  },
  {
    id: "corporate-outings",
    nodeId: "538:1598",
    eyebrow: "05 — CORPORATE OUTINGS",
    title: "STEP AWAY FROM THE WORK ROUTINE",
    description:
      "Give your team a refreshing change of environment with space to relax, enjoy recreation, interact with colleagues, and spend quality time together.",
    whatYouGet: [
      "Private resort setting",
      "Swimming pool",
      "Indoor games",
      "Water recreation",
      "Outdoor gathering spaces",
      "Group leisure areas",
      "Dining & hall spaces",
      "Event lawn & stage",
    ],
    idealFor: "Office Teams · Companies · Corporate Groups",
    duration: "Full Day · Overnight Options",
    keyDifference: "Team Time · Outside The Workplace",
    ctaLabel: "Plan Your Team Outing →",
    ctaAria: "Plan your team outing at GVK Resorts",
    ctaHref: "/booking?experience=day-outing",
    img: imgRectangle44,
    imageRightOnDesktop: true,
  },
  {
    id: "family-gatherings",
    nodeId: "538:1623",
    eyebrow: "06 — FAMILY GATHERINGS",
    title: "BRING EVERYONE TOGETHER IN ONE PLACE",
    description:
      "Create meaningful family moments in a spacious private setting where multiple households can relax, enjoy recreation, share meals, and spend time together.",
    whatYouGet: [
      "Private resort access",
      "Swimming pool",
      "Indoor games",
      "Kids' recreation",
      "Outdoor leisure spaces",
      "Dining & hall spaces",
      "Gathering areas",
      "Overnight accommodation",
    ],
    idealFor: "Extended Families · Multiple Households · Gatherings",
    duration: "Full Day · Overnight Options",
    keyDifference: "Larger Groups · Family Togetherness",
    ctaLabel: "Plan Your Family Gathering →",
    ctaAria: "Plan your family gathering at GVK Resorts",
    ctaHref: "/booking?experience=overnight-stay",
    img: imgRectangle45,
    imageRightOnDesktop: false,
  },
];

export default function ExperiencesPage() {
  return (
    <div className="experiences-page bg-[#f7f5ef] relative w-full flex flex-col" data-node-id="538:1354" data-name="Experiences Page">
      <Navbar />

      {/* HERO */}
      <header
        id="top"
        className="relative w-full min-h-[560px] sm:min-h-[640px] lg:min-h-[820px] flex flex-col items-center justify-center overflow-hidden pt-[88px] sm:pt-[116px] lg:pt-[100px] pb-[56px] sm:pb-[48px] px-[var(--container-px)]"
        data-node-id="538:1355"
      >
        <div aria-hidden className="absolute inset-0 pointer-events-none isolate">
          <img alt="" className="absolute inset-0 z-0 w-full h-full object-cover" src={imgFrame10} fetchPriority="high" loading="eager" />
          <div
            className="absolute inset-0 z-[1] bg-[rgba(0,0,0,0.65)]"
            style={{
              background:
                "linear-gradient(180deg, rgba(0, 0, 0, 0.72) 0%, rgba(0, 0, 0, 0.6) 50%, rgba(0, 0, 0, 0.72) 100%)",
              transform: "translateZ(0)",
            }}
          />
        </div>

        <div className="relative z-10 flex flex-col gap-[20px] sm:gap-[24px] lg:gap-[32px] items-center justify-center text-center max-w-[1200px] w-full mx-auto">
          <div className="flex flex-col items-center justify-center text-center text-white w-full gap-[8px]" data-node-id="538:1356">
            <p className="gvk-type-eyebrow text-white/95 gvk-hero-anim-subtitle m-0" data-node-id="538:1357">
              EXPERIENCES AT GVK
            </p>
            <h1 className="gvk-type-hero text-white gvk-hero-anim-title m-0 xl:whitespace-nowrap" data-node-id="538:1358">
              MAKE TIME FOR WHAT MATTERS
            </h1>
          </div>

          <p className="gvk-type-body-lg text-white/95 max-w-[740px] gvk-hero-anim-desc m-0" data-node-id="538:1359">
            From relaxed days with family and friends to celebrations and group outings, discover experiences designed around the way you want to spend your time.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-[14px] sm:gap-[25px] gvk-hero-anim-btn" data-node-id="538:1360">
            <a
              aria-label="Book your stay at GVK Resorts"
              href="/booking"
              className="bg-white border border-solid border-white flex items-center justify-center px-[26px] sm:px-[32px] rounded-[2px] gvk-button-52 cursor-pointer no-underline shadow-md hover:shadow-lg transition-all group"
              data-node-id="538:1361"
            >
              <span className="font-['Lora:Medium'] font-medium text-[13px] sm:text-[14px] text-[#20242b] group-hover:text-[#7c510a] whitespace-nowrap transition-colors" data-node-id="538:1362">
                BOOK YOUR STAY →
              </span>
            </a>
            <a
              aria-label="Explore experiences section"
              href="#experiences"
              className="border border-solid border-white flex items-center justify-center px-[26px] sm:px-[32px] rounded-[2px] gvk-button-52 gvk-btn-secondary-sweep cursor-pointer no-underline"
              data-node-id="538:1363"
            >
              <span className="font-['Lora:Medium'] font-medium text-[13px] sm:text-[14px] text-white whitespace-nowrap uppercase" data-node-id="538:1364">
                EXPLORE EXPERIENCES →
              </span>
            </a>
          </div>
        </div>
      </header>

      {/* INTRO */}
      <section className="gvk-container pt-[52px] sm:pt-[68px] lg:pt-[80px] pb-[20px] lg:pb-[28px] text-center" data-node-id="538:1492">
        <div className="flex flex-col gap-[14px] items-center max-w-[820px] mx-auto">
          <div className="flex flex-col gap-[6px] items-center w-full" data-node-id="538:1493">
            <p className="gvk-type-eyebrow text-[#7c510a] m-0" data-node-id="538:1494">
              MAKE YOUR STAY YOUR OWN
            </p>
            <h2 className="gvk-type-h2 text-[#20242b] font-['Playfair_Display:Medium','Playfair_Display',Georgia,serif] font-medium m-0" data-node-id="538:1495">
              CHOOSE HOW YOU WANT TO SPEND YOUR TIME
            </h2>
          </div>
          <p className="gvk-type-body-lg text-[#4f5661] m-0" data-node-id="538:1496">
            From day outings and group get-togethers to couple moments, celebrations, corporate outings, and family gatherings, explore the different ways you can enjoy GVK Resorts.
          </p>
        </div>
      </section>

      {/* EXPERIENCES LIST */}
      <section id="experiences" className="gvk-container pt-[20px] lg:pt-[28px] pb-[52px] sm:pb-[68px] lg:pb-[80px] flex flex-col gap-[56px] sm:gap-[72px] lg:gap-[80px]" data-node-id="538:1497">
        {experienceList.map((exp) => (
          <div
            key={exp.id}
            id={exp.id}
            className="grid grid-cols-1 lg:grid-cols-12 gap-[32px] lg:gap-[56px] xl:gap-[64px] items-center w-full"
            data-node-id={exp.nodeId}
          >
            {/* Image column: consistently appears first on mobile/tablet, alternates on desktop */}
            <div
              className={`lg:col-span-6 gvk-photo-zoom-wrap aspect-[572/475] max-w-[600px] max-h-[475px] mx-auto lg:mx-0 w-full overflow-hidden order-1 ${
                exp.imageRightOnDesktop ? "lg:order-2 lg:ml-auto" : "lg:order-1"
              }`}
            >
              <img
                alt={exp.title}
                className={`w-full h-full ${exp.imgClass || "object-cover"}`}
                src={exp.img}
                loading="eager" decoding="async"
              />
            </div>

            {/* Content column */}
            <div
              className={`lg:col-span-6 flex flex-col gap-[24px] lg:gap-[32px] items-start order-2 ${
                exp.imageRightOnDesktop ? "lg:order-1" : "lg:order-2"
              }`}
            >
              <div className="flex flex-col gap-[16px] items-start w-full">
                <div className="flex flex-col gap-[8px] items-start w-full">
                  <p className="gvk-type-eyebrow text-[#7c510a] m-0">{exp.eyebrow}</p>
                  <h3 className="gvk-type-h2 text-[#20242b] m-0">{exp.title}</h3>
                </div>
                <p className="gvk-type-body text-[#4f5661] m-0 max-w-[54ch]">{exp.description}</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-[16px] lg:gap-[20px] items-stretch w-full">
                {/* WHAT YOU GET card */}
                <div className="sm:col-span-5 bg-white border border-[#d9dde3] border-solid flex flex-col gap-[10px] items-start px-[14px] py-[16px] rounded-[4px]">
                  <p className="font-['Lora:Medium'] font-medium text-[17px] text-[#7c510a] flex items-center gap-[6px] m-0">
                    <Check className="size-4 text-[#7c510a] shrink-0" />
                    <span>WHAT YOU GET</span>
                  </p>
                  <ul className="font-['Lora:Regular'] font-normal list-disc pl-[20px] text-[14px] text-[#4f5661] m-0 flex flex-col gap-[4px]">
                    {exp.whatYouGet.map((point) => (
                      <li key={point} className="leading-[24px]">
                        {point}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Metadata + CTA column */}
                <div className="sm:col-span-7 flex flex-col justify-between gap-[14px]">
                  <div className="flex flex-col gap-[12px] w-full">
                    <div className="bg-white border border-[#d9dde3] border-solid flex flex-col gap-[4px] px-[16px] py-[10px] rounded-[3px]">
                      <p className="font-['Lora:Medium'] font-medium text-[16px] text-[#7c510a] flex items-center gap-[6px] m-0">
                        <Users className="size-4 text-[#7c510a] shrink-0" />
                        <span>IDEAL FOR</span>
                      </p>
                      <p className="font-['Lora:Regular'] font-normal leading-[20px] text-[14px] text-[#4f5661] m-0">
                        {exp.idealFor}
                      </p>
                    </div>

                    <div className="bg-white border border-[#d9dde3] border-solid flex flex-col gap-[4px] px-[16px] py-[10px] rounded-[3px]">
                      <p className="font-['Lora:Medium'] font-medium text-[16px] text-[#7c510a] flex items-center gap-[6px] m-0">
                        <Clock className="size-4 text-[#7c510a] shrink-0" />
                        <span>DURATION</span>
                      </p>
                      <p className="font-['Lora:Regular'] font-normal leading-[20px] text-[14px] text-[#4f5661] m-0">
                        {exp.duration}
                      </p>
                    </div>

                    <div className="bg-white border border-[#d9dde3] border-solid flex flex-col gap-[4px] px-[16px] py-[10px] rounded-[3px]">
                      <p className="font-['Lora:Medium'] font-medium text-[16px] text-[#7c510a] flex items-center gap-[6px] m-0">
                        <Sparkles className="size-4 text-[#7c510a] shrink-0" />
                        <span>KEY DIFFERENCE</span>
                      </p>
                      <p className="font-['Lora:Regular'] font-normal leading-[20px] text-[14px] text-[#4f5661] m-0">
                        {exp.keyDifference}
                      </p>
                    </div>
                  </div>

                  <a
                    aria-label={exp.ctaAria}
                    href={exp.ctaHref}
                    className="bg-[#20242b] hover:bg-[#7c510a] border border-[#20242b] hover:border-[#7c510a] border-solid flex items-center justify-center px-[16px] rounded-[4px] w-full gvk-button-52 cursor-pointer no-underline transition-colors"
                  >
                    <span className="font-['Lora:Medium'] font-medium text-[14px] text-center text-white uppercase">
                      {exp.ctaLabel}
                    </span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        ))}
      </section>

      {/* PRE-FOOTER CTA */}
      <section id="contact" className="gvk-container pt-0 pb-[52px] sm:pb-[68px] lg:pb-[80px]" data-node-id="538:1803">
        <div className="relative flex flex-col gap-[24px] sm:gap-[32px] min-h-[380px] sm:min-h-[480px] lg:min-h-[616px] items-center justify-center px-[24px] sm:px-[48px] lg:px-[64px] py-[48px] w-full overflow-hidden">
          <div aria-hidden className="absolute inset-0 pointer-events-none">
            <img alt="" className="w-full h-full object-cover" src={imgFrame125} loading="eager" decoding="async" />
            <div className="absolute bg-[rgba(0,0,0,0.6)] inset-0" />
          </div>

          <div className="relative z-10 flex flex-col gap-[12px] items-center justify-center text-center text-white max-w-[820px]" data-node-id="538:1804">
            <p className="gvk-type-eyebrow text-white/95 m-0" data-node-id="538:1806">
              READY TO PLAN YOUR EXPERIENCE?
            </p>
            <h2 className="gvk-type-h2 text-white m-0" data-node-id="538:1807">
              YOUR TIME. YOUR PEOPLE. YOUR PLACE.
            </h2>
            <p className="gvk-type-body-lg text-white/95 m-0" data-node-id="538:1808">
              Choose your experience, select your date, and book the entire resort for your group.
            </p>
          </div>

          <a
            href="/booking"
            aria-label="Book now at GVK Resorts"
            className="relative z-10 bg-white border border-solid border-white flex items-center px-[32px] rounded-[4px] gvk-button-52 no-underline cursor-pointer shadow-md hover:shadow-lg transition-all group"
            data-node-id="538:1809"
          >
            <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#20242b] group-hover:text-[#7c510a] whitespace-nowrap transition-colors" data-node-id="538:1810">
              BOOK NOW →
            </span>
          </a>

          <p className="relative z-10 font-['Lora:Regular'] font-normal text-[12px] sm:text-[14px] tracking-[0.06em] text-white/90 text-center m-0" data-node-id="538:1811">
            MADE FOR RELAXATION · FUN · TOGETHERNESS
          </p>
        </div>
      </section>

      <Footer dataNodeId="538:1648" />
    </div>
  );
}
