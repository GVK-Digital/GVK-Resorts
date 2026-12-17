import { useEffect, useRef, useState } from "react";
import Footer from "./Footer";
import Navbar from "./Navbar";
import { Check, Star, Home, Waves, Users, PartyPopper } from "lucide-react";

const assetPathPrefix = "/assets";
const imgRectangle23 = "https://ik.imagekit.io/shiva789/Resorts_website/assets/3ae7c.jpg?updatedAt=1796280966711";
const imgRectangle24 = "https://ik.imagekit.io/shiva789/Resorts_website/assets/82587.jpg?updatedAt=1796280967011";
const imgExpDayOuting = "https://ik.imagekit.io/shiva789/Resorts_website/assets/gallery-pool-loungers.jpg?updatedAt=1796280973668";
const imgRectangle25 = "https://ik.imagekit.io/shiva789/Resorts_website/assets/f261f.jpg?updatedAt=1796280972651";
const imgRectangle26 = "https://ik.imagekit.io/shiva789/Resorts_website/assets/gallery-hero-bg.jpg?updatedAt=1796280973817";
const imgRectangle27 = "https://ik.imagekit.io/shiva789/Resorts_website/assets/7c167.jpg?updatedAt=1796280966639";
const imgRectangle28 = "https://ik.imagekit.io/shiva789/Resorts_website/assets/e8d6d.jpg?updatedAt=1796280972077";
const imgRectangle29 = "https://ik.imagekit.io/shiva789/Resorts_website/assets/ff322.jpg?updatedAt=1796280973480";
const imgRectangle30 = "https://ik.imagekit.io/shiva789/Resorts_website/assets/3cc88.jpg?updatedAt=1796280966425";
const imgRectangle31 = "https://ik.imagekit.io/shiva789/Resorts_website/assets/facility-water-slide.jpg?updatedAt=1796280973510";
const imgRectangle32 = "https://ik.imagekit.io/shiva789/Resorts_website/assets/a2e9e.jpg?updatedAt=1796280967223";
const imgRectangle33 = "https://ik.imagekit.io/shiva789/Resorts_website/assets/facility-indoor-games.jpg?updatedAt=1796280973318";
const imgRectangle34 = "https://ik.imagekit.io/shiva789/Resorts_website/assets/ee01a.jpg?updatedAt=1796280971980";
const imgRectangle35 = "https://ik.imagekit.io/shiva789/Resorts_website/assets/71c3e.jpg?updatedAt=1796280967062";
const imgRectangle36 = "https://ik.imagekit.io/shiva789/Resorts_website/assets/a74da.jpg?updatedAt=1796280967071";
const imgRectangle37 = "https://ik.imagekit.io/shiva789/Resorts_website/assets/c88e0.jpg?updatedAt=1796280968749";
const imgRectangle38 = "https://ik.imagekit.io/shiva789/Resorts_website/assets/6d775.jpg?updatedAt=1796280967388";
const imgRectangle39 = "https://ik.imagekit.io/shiva789/Resorts_website/assets/experience-celebrations.jpg?updatedAt=1796280972060";
const heroVideoSrc = "https://ik.imagekit.io/shiva789/Resorts_website/assets/home-hero-video.mp4?updatedAt=1796280980274";
const heroMobileVideoSrc = "https://ik.imagekit.io/shiva789/Resorts_website/assets/home-hero-video-mobile.mp4?updatedAt=1796280980879";
const heroVideoPosterSrc = `${assetPathPrefix}/home-hero-poster-desktop.jpg`;
const heroMobilePosterSrc = `${assetPathPrefix}/home-hero-poster-mobile.jpg`;

function BackgroundBorder({ className = "" }: { className?: string }) {
  const items = [
    "PRIVATE SANCTUARY ESTATE",
    "WHOLE-PROPERTY EXCLUSIVITY",
    "6 HERITAGE BEDROOM SUITES",
    "60FT PRIVATE POOL & WATER SLIDE",
  ];

  return (
    <div className={`home-marquee-window ${className}`} data-node-id="546:281">
      <div className="home-marquee-track" data-node-id="538:921">
        {[0, 1].map((dupIdx) => (
          <div
            key={dupIdx}
            className="resort-marquee-group"
            aria-hidden={dupIdx === 1}
          >
            {items.map((label, idx) => (
              <span key={`${dupIdx}-${idx}`} className="inline-flex items-center gap-[24px]">
                <span>{label}</span>
                <span className="resort-marquee-star">✦</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

const highlights = [
  {
    nodeId: "538:247",
    title: "PRIVATE RESORT",
    desc: "Enjoy the entire property with your family, friends, or group.",
    icon: <Home className="size-[20px] sm:size-[22px]" strokeWidth={1.85} />,
  },
  {
    nodeId: "538:251",
    title: "PRIVATE POOL",
    desc: "Relax, swim, and enjoy private pool time during your stay.",
    icon: <Waves className="size-[20px] sm:size-[22px]" strokeWidth={1.85} />,
  },
  {
    nodeId: "538:255",
    title: "MADE FOR GROUPS",
    desc: "Bring your people together for memorable days, celebrations.",
    icon: <Users className="size-[20px] sm:size-[22px]" strokeWidth={1.85} />,
  },
  {
    nodeId: "538:259",
    title: "STAY & CELEBRATE",
    desc: "Stay overnight, relax together, and enjoy your private getaway.",
    icon: <PartyPopper className="size-[20px] sm:size-[22px]" strokeWidth={1.85} />,
  },
];

const experiences = [
  {
    cardId: "538:278",
    imgId: "538:279",
    img: imgExpDayOuting,
    imgPos: "object-cover",
    title: "01. DAY OUTING",
    desc: "Make the most of your time together with a relaxed day at the resort, with spaces for swimming, recreation, dining, and quality family time.",
    href: "/experiences#day-outing",
    cta: "Explore Day Outing →",
  },
  {
    cardId: "538:283",
    imgId: "538:284",
    img: imgRectangle25,
    imgPos: "object-cover object-[50%_58%]",
    title: "02. FRIENDS & GROUPS",
    desc: "Bring your friends together for a fun-filled outing with pool time, games, open spaces, and plenty of room to enjoy the day as a group.",
    href: "/experiences#friends-and-groups",
    cta: "Explore GROUP EXPERIENCES →",
  },
  {
    cardId: "538:288",
    imgId: "538:289",
    img: imgRectangle26,
    imgPos: "object-cover object-[50%_34%]",
    title: "03. COUPLE MOMENTS",
    desc: "Enjoy meaningful time together in a comfortable resort setting, with space to relax, spend time by the pool, and enjoy a peaceful day together.",
    href: "/experiences#couple-moments",
    cta: "Explore COUPLE EXPERIENCES →",
  },
  {
    cardId: "538:294",
    imgId: "538:295",
    img: imgRectangle27,
    imgPos: "object-cover",
    title: "04. BIRTHDAYS & CELEBRATIONS",
    desc: "Celebrate special occasions with your favourite people, spacious gathering areas, and a setting made for memorable moments.",
    href: "/experiences#celebrations",
    cta: "Explore CELEBRATIONS →",
  },
  {
    cardId: "538:299",
    imgId: "538:300",
    img: imgRectangle28,
    imgPos: "object-cover",
    title: "05. CORPORATE OUTINGS",
    desc: "Give your team a refreshing break from the routine with space for group activities, recreation, conversations, and relaxed time together.",
    href: "/experiences#corporate-outings",
    cta: "Explore CORPORATE OUTINGS →",
  },
  {
    cardId: "538:304",
    imgId: "538:305",
    img: imgRectangle29,
    imgPos: "object-cover",
    title: "06. FAMILY GATHERINGS",
    desc: "Gather your loved ones for a relaxed day of quality time, shared experiences, and memorable moments together.",
    href: "/experiences#family-gatherings",
    cta: "Explore FAMILY GATHERINGS →",
  },
];

const facilityCards = [
  {
    wrapId: "538:318",
    imgId: "538:319",
    img: imgRectangle30,
    title: "SWIMMING POOL",
    desc: "Enjoy private pool time with your family, friends, or group throughout your stay.",
  },
  {
    wrapId: "538:325",
    imgId: "538:326",
    img: imgRectangle31,
    title: "WATER SLIDE",
    desc: "Add more excitement to your pool experience with fun water recreation for everyone.",
  },
  {
    wrapId: "538:332",
    imgId: "538:333",
    img: imgRectangle32,
    title: "COMFORTABLE STAY",
    desc: "Relax overnight in comfortable accommodation designed for spending quality time together.",
  },
  {
    wrapId: "538:340",
    imgId: "538:341",
    img: imgRectangle33,
    title: "INDOOR GAMES",
    desc: "Keep everyone entertained with indoor activities and games during your time at the resort.",
  },
  {
    wrapId: "538:347",
    imgId: "538:348",
    img: imgRectangle34,
    title: "EVENT LAWN & STAGE",
    desc: "A spacious setting for birthdays, celebrations, gatherings, and other special occasions.",
  },
  {
    wrapId: "538:354",
    imgId: "538:355",
    img: imgRectangle35,
    title: "DINING & HALL",
    desc: "Enjoy shared meals and comfortable indoor spaces for gatherings and time together.",
  },
];

const whyChooseItems = [
  {
    nodeId: "538:370",
    num: "01",
    title: "PRIVATE RESORT EXPERIENCE",
    desc: "Enjoy the entire property privately with your family or group.",
  },
  {
    nodeId: "538:377",
    num: "02",
    title: "EVERYTHING IN ONE PLACE",
    desc: "Stay, relax, play, and celebrate without leaving the resort.",
  },
  {
    nodeId: "538:384",
    num: "03",
    title: "MADE FOR GROUPS",
    desc: "Perfect for families, friends, couples, birthdays, and group celebrations.",
  },
  {
    nodeId: "538:391",
    num: "04",
    title: "FREEDOM TO ENJOY",
    desc: "Enjoy your day your way, from relaxation to celebrations.",
  },
];

const pricingCards = [
  {
    cardId: "538:406",
    num: "01",
    title: "DAY OUTING",
    subtitle: "Enjoy a refreshing day together with pool, recreation, and open spaces.",
    price: "₹ 15,000 / DAY",
    features: [
      "Day-use access",
      "Pool & water recreation",
      "Indoor/outdoor activities",
      "Day gathering spaces",
    ],
    href: "/pricing#day-outing",
  },
  {
    cardId: "538:409",
    num: "02",
    title: "BIRTHDAYS & CELEBRATIONS",
    subtitle: "Celebrate your special moments in a private setting.",
    price: "₹ 50,000/ EVENT",
    features: [
      "Private celebration lawn",
      "Stage & gathering area",
      "Pool and recreational activities",
      "Space for decoration & setup",
    ],
    href: "/pricing#celebrations",
  },
  {
    cardId: "538:419",
    num: "03",
    title: "OVERNIGHT STAY",
    subtitle: "Bring your team together for a refreshing group experience.",
    price: "₹ 22,000 / 24 Hrs",
    features: [
      "Overnight accommodation",
      "Private resort experience",
      "Swimming pool & recreation",
      "Indoor & outdoor leisure spaces",
    ],
    href: "/pricing#overnight",
  },
];

const guestReviews = [
  {
    nodeId: "538:817",
    name: "Ananya Reddy",
    guestType: "Guest Type: Family Gathering",
    stars: 5,
    quote:
      "“We had a wonderful time with the family. The private setting, pool, and open spaces made it easy for everyone to relax and enjoy the day together.”",
  },
  {
    nodeId: "538:823",
    name: "Rahul Varma",
    guestType: "Guest Type: Friends & Group",
    stars: 5,
    quote:
      "“A great place to spend quality time with friends. We enjoyed the pool, games, and the overall privacy of having the resort space to ourselves.”",
  },
  {
    nodeId: "538:829",
    name: "Sneha Rao",
    guestType: "Guest Type: Birthday Celebration",
    stars: 4,
    quote:
      "“We celebrated a birthday here and loved having enough space for everyone to spend time together. The setting made the celebration feel relaxed.”",
  },
  {
    nodeId: "538:836",
    name: "ARJUN REDDY",
    guestType: "Guest Type: Corporate Outing",
    stars: 5,
    quote:
      "“Our team had a relaxed day away from the usual work environment. The private setting gave everyone enough space to spend time together and enjoy the outing.”",
  },
  {
    nodeId: "538:842",
    name: "PRIYA SHARMA",
    guestType: "Guest Type: Couple Moments",
    stars: 5,
    quote:
      "“We enjoyed having a quiet and private space to spend time together. The resort felt comfortable, peaceful, and easy to enjoy without any rush.”",
  },
  {
    nodeId: "538:848",
    name: "VIKRAM RAO",
    guestType: "Guest Type: Day Outing",
    stars: 4,
    quote:
      "“We visited for a day outing with our group and enjoyed the experience. The pool, open spaces, and private setting made it a comfortable day for everyone.”",
  },
  {
    nodeId: "538:855",
    name: "SAI KIRAN",
    guestType: "Guest Type: Friends & Group",
    stars: 5,
    quote:
      "“The resort was a nice place to spend time with our friends. We enjoyed the pool, games, and having the entire space to ourselves.”",
  },
  {
    nodeId: "538:861",
    name: "DIVYA REDDY",
    guestType: "Guest Type: Family Gathering",
    stars: 5,
    quote:
      "“We spent a lovely day here with our extended family. The open spaces and private setting made it easy for everyone to relax and enjoy time together.”",
  },
  {
    nodeId: "538:867",
    name: "NAVEEN KUMAR",
    guestType: "Guest Type: Birthday Celebration",
    stars: 4,
    quote:
      "“We celebrated a special birthday here and enjoyed having everyone together. The space was comfortable and gave us a relaxed setting for the celebration.”",
  },
];

export default function HomePage() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isMobileHero, setIsMobileHero] = useState<boolean>(() =>
    typeof window !== "undefined" ? window.matchMedia("(orientation: portrait)").matches : false,
  );

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mql = window.matchMedia("(orientation: portrait)");
    const handleChange = (event: MediaQueryListEvent) => setIsMobileHero(event.matches);
    setIsMobileHero(mql.matches);
    mql.addEventListener("change", handleChange);
    return () => mql.removeEventListener("change", handleChange);
  }, []);

  useEffect(() => {
    const el = videoRef.current;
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
  }, [isMobileHero]);

  return (
    <div className="home-page bg-[#f7f5ef] relative w-full flex flex-col" data-node-id="538:241" data-name="Home Page">
      <Navbar />

      {/* HERO SECTION */}
      <header
        className="relative isolate w-full min-h-[100svh] flex flex-col items-center justify-center overflow-hidden bg-black pt-[88px] pb-[48px] sm:pt-[104px] sm:pb-[56px] px-[var(--container-px)]"
        data-node-id="538:676"
      >
        <div aria-hidden className="absolute inset-0 pointer-events-none isolate z-0">
          <div className="absolute inset-0 z-0 overflow-hidden bg-black">
            <img
              aria-hidden="true"
              alt=""
              src={isMobileHero ? heroMobilePosterSrc : heroVideoPosterSrc}
              fetchPriority="high"
              loading="eager"
              decoding="sync"
              className="absolute inset-0 z-0 w-full h-full object-cover object-center"
              style={{
                filter: "brightness(0.55) contrast(1.04)",
                transform: "translateZ(0)",
              }}
            />
            <video
              key={isMobileHero ? "mobile-hero-video" : "desktop-hero-video"}
              ref={videoRef}
              className="absolute inset-0 z-[1] w-full h-full object-cover object-center"
              style={{
                filter: "brightness(0.55) contrast(1.04)",
                transform: "translateZ(0)",
              }}
              src={isMobileHero ? heroMobileVideoSrc : heroVideoSrc}
              poster={isMobileHero ? heroMobilePosterSrc : heroVideoPosterSrc}
              preload="auto"
              autoPlay
              loop
              muted
              playsInline
              onCanPlay={(e) => {
                const vid = e.currentTarget;
                vid.defaultMuted = true;
                vid.muted = true;
                vid.play().catch(() => {});
              }}
            />
          </div>
          <div
            className="absolute inset-0 z-[2]"
            style={{
              background:
                "linear-gradient(180deg, rgba(0, 0, 0, 0.58) 0%, rgba(0, 0, 0, 0.45) 45%, rgba(0, 0, 0, 0.58) 100%)",
              transform: "translateZ(0)",
            }}
          />
        </div>

        <div
          className="relative z-10 flex flex-col gap-[20px] sm:gap-[24px] lg:gap-[32px] items-center justify-center text-center max-w-[920px] w-full mx-auto"
          data-node-id="538:804"
        >
          <div className="flex flex-col items-center justify-center text-center text-white w-full gap-[8px]" data-node-id="538:805">
            <p className="gvk-type-eyebrow text-white/95 gvk-hero-anim-subtitle m-0" data-node-id="538:806">
              EXPERIENCE THE ART OF UNWINDING
            </p>
            <h1 className="gvk-type-hero text-white gvk-hero-anim-title m-0" data-node-id="538:807">
              <span className="block">A PRIVATE ESCAPE,</span>
              <span className="block font-['Playfair_Display:Medium_Italic','Playfair_Display',Georgia,serif] font-medium italic">
                MADE FOR YOU
              </span>
            </h1>
          </div>

          <p className="gvk-type-body-lg text-white/95 max-w-[680px] gvk-hero-anim-desc m-0" data-node-id="538:808">
            A refreshing resort destination for families, friends, and couples to relax, reconnect, and create unforgettable moments together.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-[14px] sm:gap-[25px] gvk-hero-anim-btn" data-node-id="538:809">
            <a
              aria-label="Book now at GVK Resorts"
              href="/booking"
              className="bg-white border border-solid border-white flex items-center justify-center px-[26px] sm:px-[32px] rounded-[4px] gvk-button-52 cursor-pointer no-underline shadow-md hover:shadow-lg transition-all group"
              data-node-id="538:810"
            >
              <span className="font-['Lora:Medium'] font-medium text-[#20242b] group-hover:text-[#7c510a] text-[13px] sm:text-[14px] whitespace-nowrap transition-colors" data-node-id="538:811">
                BOOK NOW →
              </span>
            </a>
            <a
              aria-label="Explore experiences at GVK Resorts"
              href="/experiences"
              className="border border-solid border-white flex items-center justify-center px-[26px] sm:px-[32px] rounded-[4px] gvk-button-52 gvk-btn-secondary-sweep cursor-pointer no-underline"
              data-node-id="538:812"
            >
              <span className="font-['Lora:Medium'] font-medium text-[13px] sm:text-[14px] text-white whitespace-nowrap" data-node-id="538:813">
                EXPLORE →
              </span>
            </a>
          </div>

          <p className="font-['Lora:Regular'] font-normal text-[12px] sm:text-[14px] tracking-[0.06em] text-white/90 gvk-hero-anim-pills m-0" data-node-id="538:814">
            ENTIRE RESORT BOOKING • SWIMMING POOL • GROUP-FRIENDLY
          </p>
        </div>
      </header>

      {/* FULL-WIDTH ANNOUNCEMENT STRIP */}
      <BackgroundBorder className="mt-[40px] sm:mt-[48px] lg:mt-[58px]" />

      {/* SECTION 1: WHAT MAKES GVK DIFFERENT */}
      <section className="gvk-container gvk-section-py" data-node-id="538:242">
        <div className="flex flex-col gap-[36px] lg:gap-[52px] items-center">
          <div className="flex flex-col gap-[12px] items-center text-center max-w-[820px]" data-node-id="538:243">
            <p className="gvk-type-eyebrow text-[#7c510a] m-0" data-node-id="538:244">
              THE GVK EXPERIENCE
            </p>
            <h2 className="gvk-type-h2 text-[#20242b] m-0" data-node-id="538:245">
              WHAT MAKES GVK DIFFERENT
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-[12px] sm:gap-[20px] xl:gap-[28px] w-full" data-node-id="538:246">
            {highlights.map((item) => (
              <div
                key={item.nodeId}
                className="gvk-hover-lift bg-white border border-[#e3dcd0] sm:border-[#d9dde3] border-solid flex flex-row sm:flex-col items-start sm:items-center gap-[14px] sm:gap-[16px] lg:gap-[18px] p-[16px] sm:px-[24px] sm:py-[28px] rounded-[8px] sm:rounded-[4px] shadow-[0_2px_8px_rgba(32,36,43,0.03)] sm:shadow-none text-left sm:text-center"
                data-node-id={item.nodeId}
              >
                <div
                  aria-hidden="true"
                  className="w-[42px] h-[42px] sm:w-[46px] sm:h-[46px] rounded-full bg-[#faf5eb] border border-[#7c510a]/25 flex items-center justify-center text-[#7c510a] shrink-0 mt-[2px] sm:mt-0"
                >
                  {item.icon}
                </div>

                <div className="flex flex-1 min-w-0 flex-col gap-[4px] sm:gap-[12px] items-start sm:items-center">
                  <p className="font-['Lora:Medium'] font-medium leading-[1.3] sm:leading-[25px] text-[#20242b] text-[15.5px] sm:text-[18px] m-0">
                    {item.title}
                  </p>
                  <p className="font-['Lora:Regular'] font-normal leading-[1.45] sm:leading-[22px] text-[#4f5661] text-[13.5px] sm:text-[14px] m-0">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 2: WELCOME TO GVK RESORTS */}
      <section className="gvk-container gvk-section-py" data-node-id="538:263">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-[32px] lg:gap-[48px] xl:gap-[56px] items-center">
          <div className="lg:col-span-6 gvk-photo-zoom-wrap relative aspect-[4/3] max-h-[540px] w-full overflow-hidden" data-node-id="538:264">
            <img alt="GVK Resorts poolside lawn and cottages" className="w-full h-full object-cover" src={imgRectangle23} loading="eager" decoding="async" />
          </div>

          <div className="lg:col-span-6 flex flex-col gap-[20px] items-start" data-node-id="538:265">
            <div className="flex flex-col gap-[10px] items-start" data-node-id="538:266">
              <p className="gvk-type-eyebrow text-[#7c510a] m-0" data-node-id="538:267">
                WELCOME TO GVK RESORTS
              </p>
              <h2 className="gvk-type-h2 text-[#20242b] m-0" data-node-id="538:268">
                A PLACE TO COME TOGETHER
              </h2>
            </div>

            <div className="gvk-type-body text-[#4f5661] flex flex-col gap-[16px] w-full max-w-[640px]" data-node-id="538:269">
              <p className="m-0">
                From relaxed afternoons by the pool to lively celebrations with your favourite people, GVK Resorts gives you the space to enjoy every moment together.
              </p>
              <p className="m-0">
                Set in Warangal, Telangana, the resort brings together comfortable stays, open spaces, recreation, and gathering areas for families, friends, couples, and small celebrations.
              </p>
              <p className="m-0">
                With six bedrooms, a private swimming pool, indoor recreation, and dedicated spaces for gathering, GVK Resorts offers the flexibility to make every visit your own.
              </p>
              <p className="m-0">
                Whether you are planning a refreshing day outing, an overnight stay, or a special gathering, discover a private setting where you can slow down, reconnect, and create lasting memories together.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: EXPERIENCES AT GVK */}
      <section className="gvk-container gvk-section-py" data-node-id="538:270">
        <div className="flex flex-col gap-[36px] lg:gap-[48px] items-center w-full" data-node-id="538:271">
          <div className="flex flex-col gap-[14px] items-center text-center max-w-[780px]" data-node-id="538:272">
            <div className="flex flex-col gap-[6px] items-center w-full" data-node-id="538:273">
              <p className="gvk-type-eyebrow text-[#7c510a] m-0" data-node-id="538:274">
                EXPERIENCES AT GVK
              </p>
              <h2 className="gvk-type-h2 text-[#20242b] m-0" data-node-id="538:275">
                MOMENTS MADE TOGETHER
              </h2>
            </div>
            <p className="gvk-type-body-lg text-[#4f5661] m-0" data-node-id="538:276">
              From relaxed family days and time with friends to intimate moments and special celebrations, GVK Resorts offers the setting to make every occasion feel memorable.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-[24px] lg:gap-[32px] xl:gap-[36px] w-full" data-node-id="538:277">
            {experiences.map((exp) => (
              <div
                key={exp.cardId}
                className="gvk-hover-lift bg-white border border-[#d9dde3] border-solid flex flex-col gap-[14px] items-center justify-between p-[16px] sm:p-[18px] rounded-[8px]"
                data-node-id={exp.cardId}
              >
                <div className="flex flex-col gap-[12px] items-center w-full">
                  <div className="gvk-photo-zoom-wrap aspect-[16/10] max-h-[245px] w-full overflow-hidden" data-node-id={exp.imgId}>
                    <img alt={exp.title} className={`w-full h-full ${exp.imgPos}`} src={exp.img} loading="eager" decoding="async" />
                  </div>
                  <p className="font-['Lora:Medium'] font-medium leading-[24px] text-[#20242b] text-[17px] sm:text-[18px] text-center w-full m-0">
                    {exp.title}
                  </p>
                  <p className="font-['Lora:Regular'] font-normal leading-[21px] text-[#4f5661] text-[14px] text-center m-0 w-full px-[4px]">
                    {exp.desc}
                  </p>
                </div>
                <a
                  href={exp.href}
                  className="font-['Lora:Medium'] font-medium leading-[25px] text-[#20242b] hover:text-[#7c510a] text-[14px] text-center uppercase no-underline cursor-pointer transition-colors w-full inline-block py-[4px]"
                >
                  {exp.cta}
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 4: RESORT FACILITIES */}
      <section className="gvk-container gvk-section-py" data-node-id="538:309">
        <div className="flex flex-col gap-[36px] lg:gap-[48px] items-center w-full" data-node-id="538:310">
          <div className="flex flex-col gap-[14px] items-center text-center max-w-[820px]" data-node-id="538:311">
            <div className="flex flex-col gap-[6px] items-center w-full" data-node-id="538:312">
              <p className="gvk-type-eyebrow text-[#7c510a] m-0" data-node-id="538:313">
                RESORT FACILITIES
              </p>
              <h2 className="gvk-type-h2 text-[#20242b] m-0" data-node-id="538:314">
                SPACE FOR EVERY KIND OF DAY
              </h2>
            </div>
            <p className="gvk-type-body-lg text-[#4f5661] m-0" data-node-id="538:315">
              From refreshing pool time and comfortable stays to recreation and celebration spaces, GVK Resorts brings together everything you need to enjoy your time together.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-[24px] lg:gap-[32px] xl:gap-[36px] w-full" data-node-id="538:316">
            {facilityCards.map((fac) => (
              <div
                key={fac.wrapId}
                className="gvk-photo-zoom-wrap relative aspect-[361/319] max-h-[340px] w-full overflow-hidden flex flex-col justify-end p-[18px]"
                data-node-id={fac.wrapId}
              >
                <img
                  alt={fac.title}
                  className="absolute inset-0 w-full h-full object-cover"
                  src={fac.img}
                  loading="eager" decoding="async"
                  data-node-id={fac.imgId}
                />
                <div
                  aria-hidden
                  className="absolute inset-x-0 bottom-0 h-[55%] pointer-events-none"
                  style={{
                    backgroundImage:
                      "linear-gradient(180deg, rgba(0, 0, 0, 0) 0%, rgba(0, 0, 0, 0.72) 70%)",
                  }}
                />
                <div className="relative z-10 flex flex-col gap-[4px] text-white">
                  <p className="font-['Lora:Medium'] font-medium leading-[22px] text-[16px] m-0">
                    {fac.title}
                  </p>
                  <p className="font-['Lora:Regular'] font-normal leading-[18px] text-[13px] text-white/90 m-0">
                    {fac.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <a
            href="/facilities"
            className="font-['Lora:SemiBold'] font-semibold leading-[25px] text-[#20242b] hover:text-[#7c510a] transition-colors cursor-pointer no-underline text-[14px] text-center uppercase py-[4px]"
            data-node-id="538:361"
          >
            view all facilities →
          </a>
        </div>
      </section>

      {/* SECTION 5: WHY CHOOSE GVK */}
      <section className="gvk-container gvk-section-py" data-node-id="538:362">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-[32px] lg:gap-[48px] xl:gap-[56px] items-center">
          <div className="lg:col-span-6 xl:col-span-5 flex flex-col gap-[32px] lg:gap-[40px] items-start" data-node-id="538:363">
            <div className="flex flex-col gap-[16px] items-start w-full" data-node-id="538:364">
              <div className="flex flex-col gap-[10px] items-start" data-node-id="538:365">
                <p className="gvk-type-eyebrow text-[#7c510a] m-0" data-node-id="538:366">
                  WHY CHOOSE GVK
                </p>
                <h2 className="gvk-type-h2 text-[#20242b] m-0" data-node-id="538:367">
                  WHERE EVERY MOMENT FEELS SPECIAL
                </h2>
              </div>
              <p className="gvk-type-body-lg text-[#4f5661] m-0 w-full" data-node-id="538:368">
                GVK Resorts brings together private spaces, recreation, comfortable stays, and room to celebrate, giving every group the freedom to enjoy the day their way.
              </p>
            </div>

            <div className="flex flex-col gap-[18px] w-full" data-node-id="538:369">
              {whyChooseItems.map((reason) => (
                <div key={reason.nodeId} className="flex gap-[16px] sm:gap-[20px] items-center w-full" data-node-id={reason.nodeId}>
                  <div className="bg-white rounded-[3px] size-[52px] sm:size-[60px] shrink-0 flex items-center justify-center border border-[#e8e4db]">
                    <span
                      className="font-['Playfair_Display:Regular','Playfair_Display',Georgia,serif] font-normal lining-nums tabular-nums text-[#7c510a] text-[28px] sm:text-[32px] leading-none -translate-y-[2px] block"
                      style={{ fontFeatureSettings: '"lnum" 1, "tnum" 1' }}
                    >
                      {reason.num}
                    </span>
                  </div>
                  <div className="flex flex-col gap-[4px] items-start min-w-0">
                    <p className="font-['Lora:Medium'] font-medium leading-[24px] text-[#20242b] text-[17px] sm:text-[18px] m-0">
                      {reason.title}
                    </p>
                    <p className="font-['Lora:Regular'] font-normal leading-[20px] text-[#4f5661] text-[14px] m-0">
                      {reason.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 xl:col-span-7 gvk-photo-zoom-wrap relative aspect-[4/3] max-h-[580px] w-full overflow-hidden" data-node-id="538:398">
            <img alt="GVK Resorts celebration and architecture" className="w-full h-full object-cover object-center" src={imgRectangle36} loading="eager" decoding="async" />
          </div>
        </div>
      </section>

      {/* SECTION 6: PRICING & EVENTS */}
      <section className="gvk-container gvk-section-py" data-node-id="538:399">
        <div className="flex flex-col gap-[36px] lg:gap-[48px] items-center w-full">
          <div className="flex flex-col gap-[12px] items-center text-center w-full max-w-[1200px]" data-node-id="538:400">
            <div className="flex flex-col gap-[6px] items-center w-full" data-node-id="538:401">
              <p className="gvk-type-eyebrow text-[#7c510a] m-0" data-node-id="538:402">
                PRICING &amp; EVENTS
              </p>
              <h2 className="gvk-type-h2 text-[#20242b] m-0 xl:whitespace-nowrap" data-node-id="538:403">
                FIND THE RIGHT EXPERIENCE FOR YOUR PLANS
              </h2>
            </div>
            <p className="gvk-type-body-lg text-[#4f5661] m-0 max-w-[760px]" data-node-id="538:404">
              Choose the experience that fits your occasion, group, and plans.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-[24px] lg:gap-[36px] xl:gap-[48px] w-full items-stretch" data-node-id="538:405">
            {pricingCards.map((plan) => (
              <div
                key={plan.cardId}
                className="bg-white border border-[#d9dde3] border-solid rounded-[4px] overflow-hidden flex flex-col justify-between transition-colors hover:border-[#7c510a]"
                data-node-id={plan.cardId}
              >
                <div className="bg-[#7c510a] text-white text-center px-[20px] py-[18px] flex flex-col items-center gap-[8px]">
                  <p className="font-['Lora:Medium'] font-medium text-[13px] m-0">{plan.num}</p>
                  <p className="font-['Lora:Medium'] font-medium text-[18px] leading-[24px] m-0">{plan.title}</p>
                  <p className="font-['Lora:Regular'] font-normal text-[14px] leading-[20px] text-white/90 m-0 max-w-[28ch]">
                    {plan.subtitle}
                  </p>
                  <p className="font-['Lora:Medium'] font-medium text-[26px] sm:text-[30px] leading-[1.15] mt-[6px] m-0">
                    {plan.price}
                  </p>
                </div>

                <div className="flex flex-col items-center justify-between gap-[18px] px-[20px] py-[22px] flex-1">
                  <ul className="font-['Lora:Regular'] font-normal text-[#4f5661] text-[14px] list-none p-0 m-0 flex flex-col gap-[6px]">
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-center gap-[8px]">
                        <Check className="size-3.5 text-[#7c510a] shrink-0" />
                        <span className="leading-[22px]">{feat}</span>
                      </li>
                    ))}
                  </ul>
                  <a
                    href={plan.href}
                    className="font-['Lora:SemiBold'] font-semibold leading-[26px] text-[#20242b] hover:text-[#7c510a] transition-colors cursor-pointer no-underline text-[14px] text-center uppercase"
                  >
                    VIEW DETAILS →
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 7: GUEST EXPERIENCES */}
      <section className="gvk-container gvk-section-py" data-node-id="546:350">
        <div className="flex flex-col gap-[32px] lg:gap-[48px] items-center">
          <div className="flex flex-col gap-[12px] items-center text-center w-full max-w-[1040px]" data-node-id="538:433">
            <div className="flex flex-col gap-[6px] items-center w-full" data-node-id="538:435">
              <p className="gvk-type-eyebrow text-[#7c510a] m-0" data-node-id="538:436">
                GUEST EXPERIENCES
              </p>
              <h2 className="gvk-type-h2 text-[#20242b] m-0 lg:whitespace-nowrap" data-node-id="538:437">
                GOOD TIMES, SHARED BY GUESTS
              </h2>
            </div>
            <p className="gvk-type-body-lg text-[#4f5661] m-0 max-w-[760px]" data-node-id="538:438">
              Hear what guests have to say about their time at GVK Resorts.
            </p>
          </div>

          <div
            className="gvk-reviews-strip flex gap-[20px] sm:gap-[28px] lg:gap-[36px] items-stretch w-full overflow-x-auto snap-x snap-mandatory pb-[12px]"
            data-node-id="538:815"
          >
            {guestReviews.map((review) => (
              <div
                key={review.nodeId}
                className="bg-white border border-[#d9dde3] border-solid flex flex-col gap-[16px] items-start px-[18px] py-[20px] rounded-[4px] shrink-0 w-[285px] sm:w-[345px] lg:w-[389px] snap-start"
                data-node-id={review.nodeId}
              >
                <div className="flex flex-col gap-[5px] items-start">
                  <p className="font-['Lora:Medium'] font-medium leading-[24px] text-[#20242b] text-[17px] sm:text-[18px] uppercase m-0">
                    {review.name}
                  </p>
                  <p className="font-['Lora:Regular'] font-normal leading-[20px] text-[#7c510a] text-[14px] m-0">
                    {review.guestType}
                  </p>
                  <div className="flex items-center gap-[2px] pt-[2px]">
                    {Array.from({ length: review.stars }).map((_, idx) => (
                      <Star key={idx} className="size-[13px] fill-[#f4c730] text-[#f4c730]" />
                    ))}
                  </div>
                </div>
                <p className="font-['Lora:Regular'] font-normal leading-[22px] text-[#4f5661] text-[14px] m-0">
                  {review.quote}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 8: A GLIMPSE OF GVK */}
      <section className="gvk-container gvk-section-py" data-node-id="538:439">
        <div className="flex flex-col gap-[36px] lg:gap-[48px] items-center justify-center w-full">
          <div className="flex flex-col gap-[14px] items-center text-center w-full max-w-[1040px]" data-node-id="538:440">
            <div className="flex flex-col gap-[6px] items-center w-full" data-node-id="538:441">
              <p className="gvk-type-eyebrow text-[#7c510a] m-0" data-node-id="538:442">
                A GLIMPSE OF GVK
              </p>
              <h2 className="gvk-type-h2 text-[#20242b] m-0 lg:whitespace-nowrap" data-node-id="538:443">
                MOMENTS WORTH COMING BACK TO
              </h2>
            </div>
            <p className="gvk-type-body-lg text-[#4f5661] m-0 max-w-[760px]" data-node-id="538:444">
              Explore the spaces, experiences, and moments waiting for you at GVK Resorts.
            </p>
          </div>

          <div className="flex flex-col gap-[24px] lg:gap-[40px] items-center w-full" data-node-id="538:445">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-[24px] lg:gap-[40px] items-center w-full max-w-[1160px]" data-node-id="538:447">
              <div className="md:col-span-7 home-gallery-image aspect-[548/367] max-h-[390px] overflow-hidden relative w-full" data-node-id="538:448">
                <img alt="Outdoor view at GVK Resorts" className="w-full h-full object-cover" src={imgRectangle37} loading="eager" decoding="async" />
                <div aria-hidden="true" className="home-gallery-caption">OUTDOOR VIEW</div>
              </div>
              <div className="md:col-span-5 home-gallery-image aspect-[459/307] max-h-[340px] overflow-hidden relative w-full" data-node-id="538:449">
                <img alt="Swimming pool at GVK Resorts" className="w-full h-full object-cover" src={imgRectangle38} loading="eager" decoding="async" />
                <div aria-hidden="true" className="home-gallery-caption">SWIMMING POOL</div>
              </div>
            </div>

            <div className="home-gallery-image aspect-[548/367] md:aspect-[849/433] max-h-[340px] md:max-h-[450px] overflow-hidden relative w-full max-w-[880px]" data-node-id="538:451">
              <img alt="Celebrations at GVK Resorts" className="w-full h-full object-cover" src={imgRectangle39} loading="eager" decoding="async" />
              <div aria-hidden="true" className="home-gallery-caption">CELEBRATIONS</div>
            </div>

            <a
              href="/gallery"
              className="font-['Lora:Medium'] font-medium leading-[25px] text-[#20242b] hover:text-[#7c510a] transition-colors cursor-pointer no-underline text-[14px] text-center uppercase py-[4px]"
              data-node-id="538:452"
            >
              VIEW FULL GALLERY →
            </a>
          </div>
        </div>
      </section>

      {/* SECTION 9: FIND GVK RESORTS */}
      <section className="gvk-container gvk-section-py" data-node-id="538:453">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-[32px] lg:gap-[48px] items-center">
          <div className="lg:col-span-6 flex flex-col gap-[28px] lg:gap-[40px] items-start" data-node-id="538:454">
            <div className="flex flex-col gap-[14px] items-start w-full" data-node-id="538:455">
              <div className="flex flex-col gap-[6px] items-start w-full" data-node-id="538:456">
                <p className="gvk-type-eyebrow text-[#7c510a] m-0" data-node-id="538:457">
                  FIND GVK RESORTS
                </p>
                <h2
                  className="gvk-type-h2 text-[#20242b] m-0 [text-wrap:normal]"
                  data-node-id="538:458"
                >
                  <span className="block xl:whitespace-nowrap">A DESTINATION MADE FOR</span>
                  <span className="block">MEMORIES</span>
                </h2>
              </div>
              <p className="gvk-type-body-lg text-[#4f5661] m-0 max-w-[52ch]" data-node-id="538:459">
                Located in Warangal, Telangana, GVK Resorts offers a convenient setting for private days and group gatherings.
              </p>
            </div>

            <div className="bg-[#7c510a] border border-[#8b8b8b] border-solid flex flex-col gap-[20px] items-start px-[24px] sm:px-[32px] py-[20px] rounded-[6px] w-full" data-node-id="538:460">
              <div className="flex flex-col font-['Lora:Regular'] font-normal gap-[6px] items-start text-white" data-node-id="538:461">
                <p className="leading-[25px] text-[17px] sm:text-[18px] uppercase m-0" data-node-id="538:462">
                  Location information:
                </p>
                <div className="text-[14px] leading-[24px]" data-node-id="538:463">
                  <p className="m-0">GVK RESORTS Survey No. 42/2, Warangal – Mulugu Road, Near Ghanpur,</p>
                  <p className="m-0">Warangal, Telangana — 506002, India</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-[14px] sm:gap-[24px] items-center" data-node-id="538:464">
                <a
                  href="https://www.google.com/maps/dir/?api=1&destination=Survey%20No.%2042%2F2%2C%20Warangal%20-%20Mulugu%20Road%2C%20Near%20Ghanpur%2C%20Warangal%2C%20Telangana%20506002%2C%20India"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Get directions to GVK Resorts"
                  className="bg-white flex items-center px-[20px] rounded-[2px] no-underline gvk-button-52 transition-colors group"
                  data-node-id="538:465"
                >
                  <span className="font-['Lora:Medium'] font-medium text-[#20242b] group-hover:text-[#7c510a] text-[14px] whitespace-nowrap transition-colors" data-node-id="538:466">
                    GET DIRECTIONS →
                  </span>
                </a>
                <a
                  href="tel:+916302848001"
                  aria-label="Call GVK Resorts"
                  className="border border-solid border-white flex items-center px-[24px] rounded-[4px] no-underline cursor-pointer gvk-button-52 hover:bg-white/10 transition-colors"
                  data-node-id="538:467"
                >
                  <span className="font-['Lora:Medium'] font-medium text-[14px] text-white whitespace-nowrap" data-node-id="538:468">
                    CALL US →
                  </span>
                </a>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 h-[300px] sm:h-[380px] lg:h-[477px] relative rounded-[6px] w-full overflow-hidden border border-[#d9dde3]" data-node-id="538:469" data-name="Interactive Google Map">
            <iframe
              title="Google Map showing GVK Resorts"
              className="w-full h-full border-0 rounded-[6px]"
              src="https://maps.google.com/maps?q=Survey+No.+42%2F2%2C+Warangal+-+Mulugu+Road%2C+Near+Ghanpur%2C+Warangal%2C+Telangana+506002%2C+India&z=15&output=embed"
              loading="eager" decoding="async"
              allowFullScreen
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </section>

      {/* SECTION 10: FINAL CTA */}
      <section className="gvk-container gvk-section-py" data-node-id="538:513">
        <div className="relative flex flex-col gap-[24px] sm:gap-[32px] min-h-[380px] sm:min-h-[480px] lg:min-h-[616px] items-center justify-center px-[24px] sm:px-[48px] lg:px-[64px] py-[48px] w-full overflow-hidden">
          <div aria-hidden className="absolute inset-0 pointer-events-none">
            <img alt="" className="w-full h-full object-cover" src={imgRectangle24} loading="eager" decoding="async" />
            <div className="absolute bg-[rgba(0,0,0,0.6)] inset-0" />
          </div>

          <div className="relative z-10 flex flex-col gap-[12px] items-center justify-center text-center text-white max-w-[780px]" data-node-id="538:514">
            <p className="gvk-type-eyebrow text-white/95 m-0" data-node-id="538:516">
              READY TO BOOK?
            </p>
            <h2 className="gvk-type-h2 text-white m-0" data-node-id="538:517">
              MAKE YOUR NEXT DAY MEMORABLE
            </h2>
            <p className="gvk-type-body-lg text-white/95 m-0" data-node-id="538:518">
              Choose your date and book the entire resort for your group.
            </p>
          </div>

          <a
            href="/booking"
            aria-label="Book your stay at GVK Resorts"
            className="relative z-10 bg-white border border-solid border-white flex items-center px-[32px] rounded-[4px] no-underline cursor-pointer gvk-button-52 shadow-md hover:shadow-lg transition-all group"
            data-node-id="538:519"
          >
            <span className="font-['Lora:Medium'] font-medium text-[#20242b] group-hover:text-[#7c510a] text-[14px] whitespace-nowrap transition-colors" data-node-id="538:520">
              BOOK NOW →
            </span>
          </a>
        </div>
      </section>

      <Footer dataNodeId="538:521" />
    </div>
  );
}
