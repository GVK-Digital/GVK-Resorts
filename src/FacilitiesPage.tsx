import type { ReactNode } from "react";
import Footer from "./Footer";
import Navbar from "./Navbar";
import { Waves, Sparkles, BedDouble, Gamepad2, Music } from "lucide-react";

const imgFrame10 = "https://ik.imagekit.io/shiva789/Resorts_website/assets/experience-day-outing.jpg?updatedAt=1796280972142";
const imgRectangle40 = "https://ik.imagekit.io/shiva789/Resorts_website/assets/facility-swimming-pool.jpg?updatedAt=1796280973407";
const imgRectangle41 = "https://ik.imagekit.io/shiva789/Resorts_website/assets/facility-water-slide.jpg?updatedAt=1796280973510";
const imgRectangle42 = "https://ik.imagekit.io/shiva789/Resorts_website/assets/facility-guest-rooms.jpg?updatedAt=1796280973146";
const imgRectangle43 = "https://ik.imagekit.io/shiva789/Resorts_website/assets/facility-indoor-games.jpg?updatedAt=1796280973318";
const imgRectangle44 = "https://ik.imagekit.io/shiva789/Resorts_website/assets/facility-kids-recreation.jpg?updatedAt=1796280973451";
const imgRectangle45 = "https://ik.imagekit.io/shiva789/Resorts_website/assets/facility-event-lawn.jpg?updatedAt=1796280973257";
const imgRectangle46 = "https://ik.imagekit.io/shiva789/Resorts_website/assets/facility-bbq-kitchen.jpg?updatedAt=1796280973128";
const imgRectangle47 = "https://ik.imagekit.io/shiva789/Resorts_website/assets/facility-music-setup.jpg?updatedAt=1796280973429";
const imgFrame125 = "https://ik.imagekit.io/shiva789/Resorts_website/assets/6d775.jpg?updatedAt=1796280967388";

interface FacilityItem {
  nodeId: string;
  eyebrow: string;
  icon?: ReactNode;
  title: string;
  desc: string;
  img: string;
  imageLeftOnDesktop: boolean;
}

const facilities: FacilityItem[] = [
  {
    nodeId: "538:1951",
    eyebrow: "SWIMMING POOL",
    icon: <Waves className="size-4 text-[#7c510a] shrink-0" />,
    title: "A REFRESHING SPACE TO SWIM & UNWIND",
    desc: "Enjoy the resort's private swimming pool during your visit. The pool offers ample space for swimming and relaxation. Spend quality time with family, friends, or your group. Enjoy refreshing pool time in a comfortable setting. A dedicated space for leisure, recreation, and fun.",
    img: imgRectangle40,
    imageLeftOnDesktop: true,
  },
  {
    nodeId: "538:1958",
    eyebrow: "WATER SLIDE",
    icon: <Sparkles className="size-4 text-[#7c510a] shrink-0" />,
    title: "BRING MORE EXCITEMENT TO THE WATER",
    desc: "Enjoy the resort's water slide alongside the private swimming pool. It adds more fun and excitement to your pool time. Guests can enjoy sliding, playing, and spending quality time together. The water slide brings an exciting touch to the resort's water recreation area.",
    img: imgRectangle41,
    imageLeftOnDesktop: false,
  },
  {
    nodeId: "538:1965",
    eyebrow: "COMFORTABLE STAY",
    icon: <BedDouble className="size-4 text-[#7c510a] shrink-0" />,
    title: "SIX BEDROOMS FOR A RELAXED STAY",
    desc: "Enjoy a comfortable overnight stay within the private resort. The property includes six bedrooms designed for families, friends, and groups. Guests can relax together and make the most of their time at the resort.",
    img: imgRectangle42,
    imageLeftOnDesktop: true,
  },
  {
    nodeId: "538:1972",
    eyebrow: "INDOOR GAMES",
    icon: <Gamepad2 className="size-4 text-[#7c510a] shrink-0" />,
    title: "FUN & ENTERTAINMENT FOR EVERYONE TO ENJOY",
    desc: "Enjoy indoor games and recreational activities within the resort. The space offers a comfortable option for entertainment beyond the pool and outdoor areas. Spend time playing, relaxing, and enjoying friendly moments together.",
    img: imgRectangle43,
    imageLeftOnDesktop: false,
  },
  {
    nodeId: "538:1979",
    eyebrow: "KIDS' RECREATION",
    title: "A DEDICATED SPACE FOR CHILDREN TO PLAY",
    desc: "Give children their own space to play and enjoy during your resort visit. The kids' recreation area adds more fun to family time at GVK Resorts. It gives little ones a dedicated space for entertainment while families relax and spend time together.",
    img: imgRectangle44,
    imageLeftOnDesktop: true,
  },
  {
    nodeId: "538:1986",
    eyebrow: "EVENT LAWN & STAGE",
    title: "A SPACIOUS SETTING FOR SPECIAL OCCASIONS",
    desc: "Enjoy a spacious outdoor lawn with a dedicated stage for your events. The area provides room for guests to gather, celebrate, and spend time together. It is suitable for birthdays, small celebrations, family gatherings, and other private occasions.",
    img: imgRectangle45,
    imageLeftOnDesktop: false,
  },
  {
    nodeId: "538:1993",
    eyebrow: "BBQ & KITCHEN ACCESSORIES",
    title: "Cook, Grill & Dine Together",
    desc: "Enjoy your meals your way with essential kitchen accessories for preparing food and a dedicated BBQ setup for outdoor cooking. Guests can bring their own ingredients, cook together, and enjoy relaxed meals with family and friends.",
    img: imgRectangle46,
    imageLeftOnDesktop: true,
  },
  {
    nodeId: "538:2000",
    eyebrow: "MUSIC SETUP",
    icon: <Music className="size-4 text-[#7c510a] shrink-0" />,
    title: "MUSIC TO KEEP THE MOMENTS GOING",
    desc: "Enjoy music during your time at GVK Resorts with the available music setup. Create the right atmosphere for group outings, celebrations, and relaxed moments together. The setup adds more energy to your private resort experience.",
    img: imgRectangle47,
    imageLeftOnDesktop: false,
  },
];

export default function FacilitiesPage() {
  return (
    <div className="facilities-page bg-[#f7f5ef] relative w-full flex flex-col" data-node-id="538:1812" data-name="facilities page">
      <Navbar />

      {/* HERO */}
      <header
        className="relative w-full min-h-[560px] sm:min-h-[640px] lg:min-h-[820px] flex flex-col items-center justify-center overflow-hidden pt-[88px] sm:pt-[116px] lg:pt-[100px] pb-[56px] sm:pb-[48px] px-[var(--container-px)]"
        data-node-id="538:1813"
      >
        <div aria-hidden className="absolute inset-0 pointer-events-none isolate">
          <img alt="" className="absolute inset-0 z-0 w-full h-full object-cover" src={imgFrame10} fetchPriority="high" loading="eager" />
          <div
            className="absolute inset-0 z-[1] bg-[rgba(0,0,0,0.75)]"
            style={{
              background:
                "linear-gradient(180deg, rgba(0, 0, 0, 0.78) 0%, rgba(0, 0, 0, 0.68) 45%, rgba(0, 0, 0, 0.78) 100%)",
              transform: "translateZ(0)",
            }}
          />
        </div>

        <div className="relative z-10 flex flex-col gap-[20px] sm:gap-[24px] lg:gap-[32px] items-center justify-center text-center max-w-[1260px] w-full mx-auto">
          <div className="flex flex-col items-center justify-center text-center text-white w-full gap-[8px]" data-node-id="538:1814">
            <p className="gvk-type-eyebrow text-white/95 gvk-hero-anim-subtitle m-0" data-node-id="538:1815">
              FACILITIES AT GVK
            </p>
            <h1 className="gvk-type-hero text-white gvk-hero-anim-title m-0 [text-wrap:normal]" data-node-id="538:1816">
              <span className="xl:whitespace-nowrap">EVERYTHING YOU NEED TO ENJOY</span>{" "}
              <span className="xl:block xl:whitespace-nowrap">YOUR STAY</span>
            </h1>
          </div>

          <p className="gvk-type-body-lg text-white/95 max-w-[780px] gvk-hero-anim-desc m-0" data-node-id="538:1817">
            Discover the spaces and facilities at GVK Resorts, created for relaxation, recreation, comfortable stays, and memorable time together.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-[14px] sm:gap-[24px] gvk-hero-anim-btn" data-node-id="538:1818">
            <a
              aria-label="Book your stay at GVK Resorts"
              href="/booking"
              className="bg-white border border-solid border-white flex items-center justify-center px-[18px] sm:px-[32px] rounded-[2px] gvk-button-52 cursor-pointer no-underline shadow-md hover:shadow-lg transition-all group"
              data-node-id="538:1819"
            >
              <span className="font-['Lora:Medium'] font-medium text-[13px] sm:text-[14px] text-[#20242b] group-hover:text-[#7c510a] whitespace-nowrap transition-colors" data-node-id="538:1820">
                BOOK YOUR STAY →
              </span>
            </a>
            <a
              aria-label="Explore facilities section"
              href="#facilities"
              className="border border-solid border-white flex items-center justify-center px-[18px] sm:px-[32px] rounded-[2px] gvk-button-52 gvk-btn-secondary-sweep cursor-pointer no-underline"
              data-node-id="538:1821"
            >
              <span className="font-['Lora:Medium'] font-medium text-[13px] sm:text-[14px] text-white whitespace-nowrap" data-node-id="538:1822">
                EXPLORE FACILITIES →
              </span>
            </a>
          </div>
        </div>
      </header>

      {/* FACILITIES EDITORIAL ROWS */}
      <section
        id="facilities"
        className="gvk-container gvk-section-py flex flex-col gap-[56px] sm:gap-[72px] lg:gap-[80px]"
        data-node-id="538:1950"
      >
        {facilities.map((item) => (
          <div
            key={item.nodeId}
            className="grid grid-cols-1 lg:grid-cols-12 gap-[32px] lg:gap-[56px] xl:gap-[64px] items-center w-full"
            data-node-id={item.nodeId}
          >
            {/* Image column: always first on mobile/tablet, alternating left/right on desktop */}
            <div
              className={`lg:col-span-6 gvk-photo-zoom-wrap aspect-[606/419] max-w-[606px] max-h-[430px] mx-auto lg:mx-0 w-full overflow-hidden order-1 ${
                item.imageLeftOnDesktop ? "lg:order-1" : "lg:order-2 lg:ml-auto"
              }`}
            >
              <img
                alt={item.eyebrow}
                className="w-full h-full object-cover"
                src={item.img}
                loading="eager" decoding="async"
              />
            </div>

            {/* Text column */}
            <div
              className={`lg:col-span-6 flex flex-col gap-[16px] items-start order-2 ${
                item.imageLeftOnDesktop ? "lg:order-2" : "lg:order-1"
              }`}
            >
              <div className="flex flex-col gap-[10px] items-start w-full">
                <p className="gvk-type-eyebrow text-[#7c510a] flex items-center gap-[8px] m-0">
                  {item.icon}
                  <span>{item.eyebrow}</span>
                </p>
                <h2 className="gvk-type-h2 text-[#20242b] m-0">{item.title}</h2>
              </div>
              <p className="gvk-type-body text-[#4f5661] m-0 max-w-[56ch]">{item.desc}</p>
            </div>
          </div>
        ))}
      </section>

      {/* PRE-FOOTER CTA */}
      <section className="gvk-container gvk-section-py" data-node-id="538:2007">
        <div className="relative flex flex-col gap-[24px] sm:gap-[32px] min-h-[380px] sm:min-h-[480px] lg:min-h-[616px] items-center justify-center px-[24px] sm:px-[48px] lg:px-[64px] py-[48px] w-full overflow-hidden">
          <div aria-hidden className="absolute inset-0 pointer-events-none">
            <img alt="" className="w-full h-full object-cover" src={imgFrame125} loading="eager" decoding="async" />
            <div className="absolute bg-[rgba(0,0,0,0.7)] inset-0" />
          </div>

          <div className="relative z-10 flex flex-col gap-[12px] items-center justify-center text-center text-white max-w-[780px]" data-node-id="538:2008">
            <p className="gvk-type-eyebrow text-white/95 m-0" data-node-id="538:2010">
              READY TO BOOK?
            </p>
            <h2 className="gvk-type-h2 text-white m-0" data-node-id="538:2011">
              YOUR RESORT DAY STARTS HERE
            </h2>
            <p className="gvk-type-body-lg text-white/95 m-0" data-node-id="538:2012">
              Choose your date and book the entire resort for your group.
            </p>
          </div>

          <a
            href="/booking"
            aria-label="Book now at GVK Resorts"
            className="relative z-10 bg-white border border-solid border-white flex items-center px-[32px] rounded-[4px] gvk-button-52 no-underline cursor-pointer shadow-md hover:shadow-lg transition-all group"
            data-node-id="538:2013"
          >
            <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#20242b] group-hover:text-[#7c510a] whitespace-nowrap transition-colors" data-node-id="538:2014">
              BOOK NOW →
            </span>
          </a>

          <p className="relative z-10 font-['Lora:Regular'] font-normal text-[12px] sm:text-[14px] tracking-[0.06em] text-white/90 text-center m-0" data-node-id="538:2015">
            SPACE TO RELAX · PLAY · CELEBRATE
          </p>
        </div>
      </section>

      <Footer dataNodeId="538:2016" id="contact" />
    </div>
  );
}
