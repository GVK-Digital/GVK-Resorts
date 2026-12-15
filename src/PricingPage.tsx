import Footer from "./Footer";
import Navbar from "./Navbar";
import { CheckCircle2, Tag, Clock, Users, CalendarCheck, Key, CreditCard } from "lucide-react";

const imgFrame10 = "https://ik.imagekit.io/shiva789/Resorts_website/assets/6d775.jpg?updatedAt=1796280967388";
const imgFrame125 = "https://ik.imagekit.io/shiva789/Resorts_website/assets/71c3e.jpg?updatedAt=1796280967062";

const beforeYouBookItems = [
  {
    nodeId: "538:3022",
    num: "01",
    icon: <CalendarCheck className="size-[20px] text-[#7c510a] shrink-0" />,
    title: "Check your date before booking",
    desc: "Select your preferred date during the booking process and the system will automatically check whether GVK Resorts is available. If your selected date is unavailable, you can choose another date before continuing.",
  },
  {
    nodeId: "538:3025",
    num: "02",
    icon: <Key className="size-[20px] text-[#7c510a] shrink-0" />,
    title: "The entire resort is yours",
    desc: "Every booking is made for the entire private resort rather than individual rooms. Your selected package, date, and booking duration determine the access and experience available to your group.",
  },
  {
    nodeId: "538:3028",
    num: "03",
    icon: <Users className="size-[20px] text-[#7c510a] shrink-0" />,
    title: "Plan your group accordingly",
    desc: "Guest capacity varies depending on the selected package. The applicable capacity will be clearly displayed during the booking process so you can choose the option that suits your group.",
  },
  {
    nodeId: "538:3031",
    num: "04",
    icon: <CreditCard className="size-[20px] text-[#7c510a] shrink-0" />,
    title: "Know your total before you pay",
    desc: "Your selected package price, applicable charges, payment amount, and any remaining balance will be displayed clearly before you proceed with payment and confirm your booking.",
  },
];

export default function PricingPage() {
  return (
    <div className="pricing-page bg-[#f7f5ef] relative w-full flex flex-col" data-node-id="538:2806" data-name="pricing page">
      <Navbar />

      {/* HERO */}
      <header
        className="relative w-full min-h-[560px] sm:min-h-[640px] lg:min-h-[820px] flex flex-col items-center justify-center overflow-hidden pt-[88px] sm:pt-[118px] lg:pt-[124px] pb-[56px] sm:pb-[56px] px-[var(--container-px)]"
        data-node-id="538:2807"
      >
        <div aria-hidden className="absolute inset-0 pointer-events-none isolate">
          <img alt="" className="absolute inset-0 z-0 w-full h-full object-cover" src={imgFrame10} fetchPriority="high" loading="eager" />
          <div
            className="absolute inset-0 z-[1] bg-[rgba(0,0,0,0.7)]"
            style={{
              background:
                "linear-gradient(180deg, rgba(0, 0, 0, 0.76) 0%, rgba(0, 0, 0, 0.66) 50%, rgba(0, 0, 0, 0.76) 100%)",
              transform: "translateZ(0)",
            }}
          />
        </div>

        <div className="relative z-10 flex flex-col gap-[20px] sm:gap-[24px] lg:gap-[32px] items-center justify-center text-center max-w-[1260px] w-full mx-auto">
          <div className="flex flex-col items-center justify-center text-center text-white w-full gap-[8px]" data-node-id="538:2808">
            <p className="gvk-type-eyebrow text-white/95 gvk-hero-anim-subtitle m-0" data-node-id="538:2809">
              PLAN YOUR VISIT
            </p>
            <h1 className="gvk-type-hero text-white gvk-hero-anim-title m-0 [text-wrap:normal]" data-node-id="538:2810">
              <span className="xl:whitespace-nowrap">ONE RESORT. THREE WAYS TO</span>{" "}
              <span className="xl:block xl:whitespace-nowrap">ENJOY IT.</span>
            </h1>
          </div>

          <p className="gvk-type-body-lg text-white/95 max-w-[740px] gvk-hero-anim-desc m-0" data-node-id="538:2811">
            Compare our day outing, celebration, and overnight options to understand what each experience includes before you book.
          </p>

          <div className="flex items-center justify-center gvk-hero-anim-btn">
            <a
              aria-label="Book your stay at GVK Resorts"
              href="/booking"
              className="bg-white border border-solid border-white flex items-center justify-center px-[28px] sm:px-[32px] rounded-[2px] gvk-button-52 cursor-pointer no-underline shadow-md hover:shadow-lg transition-all group"
              data-node-id="538:2812"
            >
              <span className="font-['Lora:Medium'] font-medium text-[13px] sm:text-[14px] text-[#20242b] group-hover:text-[#7c510a] whitespace-nowrap transition-colors" data-node-id="538:2813">
                BOOK YOUR STAY →
              </span>
            </a>
          </div>
        </div>
      </header>

      {/* PRICING PACKAGES */}
      <section id="pricing" className="gvk-container gvk-section-py flex flex-col gap-[48px] sm:gap-[64px] lg:gap-[80px]" data-node-id="538:2941">
        {/* 01 — DAY OUTING */}
        <div
          id="day-outing"
          className="bg-white border border-[#d9dde3] border-solid rounded-[6px] p-[24px] sm:p-[36px] lg:p-[48px] grid grid-cols-1 lg:grid-cols-12 gap-[32px] lg:gap-[56px] items-center w-full"
          data-node-id="538:2942"
        >
          <div className="lg:col-span-6 flex flex-col gap-[24px] items-start" data-node-id="538:2943">
            <div className="flex flex-col gap-[10px] items-start w-full" data-node-id="538:2944">
              <p className="gvk-type-eyebrow text-[#7c510a] m-0" data-node-id="538:2945">
                01 — DAY OUTING
              </p>
              <h2 className="gvk-type-h2 text-[#20242b] font-['Playfair_Display:Medium','Playfair_Display',Georgia,serif] font-medium m-0" data-node-id="538:2946">
                A DAY MADE FOR YOUR KIND OF FUN
              </h2>
              <p className="gvk-type-body text-[#4f5661] m-0" data-node-id="538:2947">
                Enjoy the entire resort for a full day with your family, friends, or group. Spend your time swimming, playing, relaxing, and enjoying the resort&apos;s open spaces together, without the need for an overnight stay.
              </p>
            </div>

            <div className="flex flex-col gap-[10px] items-start w-full" data-node-id="538:2948">
              <p className="font-['Lora:Medium'] font-medium text-[18px] text-[#7c510a] m-0" data-node-id="538:2949">
                WHAT&apos;S INCLUDED
              </p>
              <div className="font-['Lora:Regular'] font-normal text-[14px] text-[#4f5661] flex flex-col gap-[8px]" data-node-id="538:2950">
                {[
                  "Enjoy exclusive use of the resort during your selected day outing.",
                  "Spend time swimming, relaxing, and enjoying the private pool with your group.",
                  "Enjoy the water slide and additional pool activities during your visit.",
                  "Spend time playing indoor games and enjoying recreational activities beyond the pool.",
                  "Children can enjoy their own dedicated recreation area during the outing.",
                  "Use the resort's open areas for sitting, relaxing, and spending time together.",
                  "Use the available dining and hall spaces for preparing, serving, and enjoying meals.",
                ].map((line) => (
                  <p key={line} className="m-0 flex items-start gap-[8px]">
                    <CheckCircle2 className="size-[15px] text-[#7c510a] shrink-0 mt-[5px]" />
                    <span className="leading-[24px]">{line}</span>
                  </p>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 flex flex-col gap-[24px] items-center w-full" data-node-id="538:2951">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-[16px] lg:gap-[20px] w-full items-start" data-node-id="538:2952">
              <div className="bg-white border-2 border-[#7c510a] border-solid flex flex-col gap-[8px] items-center justify-center p-[18px] rounded-[3px] text-center" data-node-id="538:2953">
                <p className="font-['Lora:Medium'] font-medium text-[17px] text-[#20242b] flex items-center justify-center gap-[6px] m-0" data-node-id="538:2954">
                  <Tag className="size-[16px] text-[#7c510a] shrink-0" />
                  <span>PRICE</span>
                </p>
                <p className="font-['Lora:Medium'] font-medium text-[#7c510a] m-0 leading-tight" data-node-id="538:2955">
                  <span className="text-[28px] sm:text-[36px] lg:text-[32px] xl:text-[46px] whitespace-nowrap">₹ 15,000</span>{" "}
                  <span className="text-[14px] whitespace-nowrap">/Day</span>
                </p>
              </div>

              <div className="bg-white border-2 border-[#7c510a] border-solid flex flex-col gap-[8px] items-center justify-center p-[18px] rounded-[3px] text-center sm:mt-[36px]" data-node-id="538:2956">
                <p className="font-['Lora:Medium'] font-medium text-[17px] text-[#20242b] flex items-center justify-center gap-[6px] m-0" data-node-id="538:2957">
                  <Clock className="size-[16px] text-[#7c510a] shrink-0" />
                  <span>DURATION</span>
                </p>
                <p className="font-['Lora:Medium'] font-medium text-[26px] sm:text-[34px] lg:text-[30px] xl:text-[44px] text-[#7c510a] leading-tight whitespace-nowrap m-0" data-node-id="538:2958">
                  DAY TIME
                </p>
              </div>

              <div className="bg-white border-2 border-[#7c510a] border-solid flex flex-col gap-[8px] items-center justify-center p-[18px] rounded-[3px] text-center sm:col-span-2 sm:max-w-[272px] sm:mx-auto w-full" data-node-id="538:2959">
                <p className="font-['Lora:Medium'] font-medium text-[17px] text-[#20242b] flex items-center justify-center gap-[6px] m-0" data-node-id="538:2960">
                  <Users className="size-[16px] text-[#7c510a] shrink-0" />
                  <span>GUEST CAPACITY</span>
                </p>
                <p className="font-['Lora:Medium'] font-medium text-[#7c510a] m-0 leading-tight" data-node-id="538:2961">
                  <span className="text-[14px]">Up to </span>
                  <span className="text-[32px] sm:text-[40px] lg:text-[38px] xl:text-[46px] whitespace-nowrap">25</span>{" "}
                  <span className="text-[14px]">Guests</span>
                </p>
              </div>
            </div>

            <a
              aria-label="Book day outing at GVK Resorts"
              href="/booking?experience=day-outing"
              className="bg-[#20242b] hover:bg-[#7c510a] flex items-center justify-center px-[32px] rounded-[4px] w-full sm:w-auto min-w-[245px] gvk-button-52 cursor-pointer no-underline transition-colors"
              data-node-id="538:2962"
            >
              <span className="font-['Lora:Medium'] font-medium text-[14px] text-white whitespace-nowrap" data-node-id="538:2964">
                BOOK DAY OUTING →
              </span>
            </a>
          </div>
        </div>

        {/* 02 — BIRTHDAYS & CELEBRATIONS */}
        <div
          id="celebrations"
          className="bg-white border border-[#d9dde3] border-solid rounded-[6px] p-[24px] sm:p-[36px] lg:p-[48px] grid grid-cols-1 lg:grid-cols-12 gap-[32px] lg:gap-[56px] items-center w-full"
          data-node-id="538:2965"
        >
          <div className="lg:col-span-6 flex flex-col gap-[24px] items-start" data-node-id="538:2966">
            <div className="flex flex-col gap-[10px] items-start w-full" data-node-id="538:2967">
              <p className="gvk-type-eyebrow text-[#7c510a] m-0" data-node-id="538:2970">
                02 — BIRTHDAYS &amp; CELEBRATIONS
              </p>
              <h2 className="gvk-type-h2 text-[#20242b] font-['Playfair_Display:Medium','Playfair_Display',Georgia,serif] font-medium m-0" data-node-id="538:2971">
                TURN YOUR MOMENTS INTO MEMORIES
              </h2>
              <p className="gvk-type-body text-[#4f5661] m-0" data-node-id="538:2972">
                Bring your family and friends together for a memorable celebration in a private resort setting. Enjoy a spacious event lawn, dedicated stage, sound system, and gathering spaces designed to make your special occasion comfortable, enjoyable, and memorable.
              </p>
            </div>

            <div className="flex flex-col gap-[10px] items-start w-full" data-node-id="538:2974">
              <p className="font-['Lora:Medium'] font-medium text-[18px] text-[#7c510a] m-0" data-node-id="538:2975">
                WHAT&apos;S INCLUDED
              </p>
              <div className="font-['Lora:Regular'] font-normal text-[14px] text-[#4f5661] flex flex-col gap-[8px]" data-node-id="538:2976">
                {[
                  "Enjoy the entire private resort setting for your special occasion and invited guests.",
                  "Use the spacious outdoor lawn as the main gathering area for your celebration.",
                  "Use the dedicated stage for cake cutting, performances, and special moments.",
                  "Use the available sound system for music, entertainment, and celebration activities.",
                  "Enjoy comfortable spaces for guests to gather, interact, celebrate, and spend time.",
                  "Enjoy swimming and available water recreation with family, friends, and invited guests.",
                  "Enjoy indoor games and recreational activities throughout your celebration.",
                  "Use the dining and hall spaces to prepare, serve, and enjoy meals.",
                ].map((line) => (
                  <p key={line} className="m-0 flex items-start gap-[8px]">
                    <CheckCircle2 className="size-[15px] text-[#7c510a] shrink-0 mt-[5px]" />
                    <span className="leading-[24px]">{line}</span>
                  </p>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 flex flex-col gap-[24px] items-center w-full" data-node-id="538:2977">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-[16px] lg:gap-[20px] w-full items-start">
              <div className="bg-white border-2 border-[#7c510a] border-solid flex flex-col gap-[8px] items-center justify-center p-[18px] rounded-[3px] text-center" data-node-id="538:2981">
                <p className="font-['Lora:Medium'] font-medium text-[17px] text-[#20242b] flex items-center justify-center gap-[6px] m-0" data-node-id="538:2982">
                  <Tag className="size-[16px] text-[#7c510a] shrink-0" />
                  <span>PRICE</span>
                </p>
                <p className="font-['Lora:Medium'] font-medium text-[#7c510a] m-0 leading-tight" data-node-id="538:2983">
                  <span className="text-[28px] sm:text-[36px] lg:text-[32px] xl:text-[46px] whitespace-nowrap">₹ 50,000</span>{" "}
                  <span className="text-[14px] whitespace-nowrap">/Event</span>
                </p>
              </div>

              <div className="bg-white border-2 border-[#7c510a] border-solid flex flex-col gap-[8px] items-center justify-center p-[18px] rounded-[3px] text-center sm:mt-[36px]" data-node-id="538:2984">
                <p className="font-['Lora:Medium'] font-medium text-[17px] text-[#20242b] flex items-center justify-center gap-[6px] m-0" data-node-id="538:2985">
                  <Clock className="size-[16px] text-[#7c510a] shrink-0" />
                  <span>DURATION</span>
                </p>
                <p className="font-['Lora:Medium'] font-medium text-[26px] sm:text-[34px] lg:text-[30px] xl:text-[44px] text-[#7c510a] uppercase leading-tight whitespace-nowrap m-0" data-node-id="538:2986">
                  Full Day
                </p>
              </div>

              <div className="bg-white border-2 border-[#7c510a] border-solid flex flex-col gap-[8px] items-center justify-center p-[18px] rounded-[3px] text-center sm:col-span-2 sm:max-w-[272px] sm:mx-auto w-full" data-node-id="538:2987">
                <p className="font-['Lora:Medium'] font-medium text-[17px] text-[#20242b] flex items-center justify-center gap-[6px] m-0" data-node-id="538:2988">
                  <Users className="size-[16px] text-[#7c510a] shrink-0" />
                  <span>GUEST CAPACITY</span>
                </p>
                <p className="font-['Lora:Medium'] font-medium text-[#7c510a] m-0 leading-tight" data-node-id="538:2989">
                  <span className="text-[14px]">Up to </span>
                  <span className="text-[32px] sm:text-[40px] lg:text-[38px] xl:text-[46px] whitespace-nowrap">100</span>{" "}
                  <span className="text-[14px]">Guests</span>
                </p>
              </div>
            </div>

            <a
              aria-label="Plan your celebration at GVK Resorts"
              href="/booking?experience=celebrations"
              className="bg-[#20242b] hover:bg-[#7c510a] flex items-center justify-center px-[32px] rounded-[4px] w-full sm:w-auto min-w-[245px] gvk-button-52 cursor-pointer no-underline transition-colors"
              data-node-id="538:2978"
            >
              <span className="font-['Lora:Medium'] font-medium text-[14px] text-white whitespace-nowrap" data-node-id="538:2980">
                PLAN YOUR CELEBRATION →
              </span>
            </a>
          </div>
        </div>

        {/* 03 — OVERNIGHT STAY */}
        <div
          id="overnight"
          className="bg-white border border-[#d9dde3] border-solid rounded-[6px] p-[24px] sm:p-[36px] lg:p-[48px] grid grid-cols-1 lg:grid-cols-12 gap-[32px] lg:gap-[56px] items-center w-full"
          data-node-id="538:2990"
        >
          <div className="lg:col-span-6 flex flex-col gap-[24px] items-start" data-node-id="538:2991">
            <div className="flex flex-col gap-[10px] items-start w-full" data-node-id="538:2992">
              <p className="gvk-type-eyebrow text-[#7c510a] m-0" data-node-id="538:2995">
                03 — OVERNIGHT STAY
              </p>
              <h2 className="gvk-type-h2 text-[#20242b] font-['Playfair_Display:Medium','Playfair_Display',Georgia,serif] font-medium m-0" data-node-id="538:2996">
                STAY LONGER, ENJOY MORE TOGETHER
              </h2>
              <p className="gvk-type-body text-[#4f5661] m-0" data-node-id="538:2997">
                Make the resort your private stay for the night and enjoy more time together without rushing your day. With six bedrooms, recreation, dining spaces, a BBQ setup, and music, you can relax comfortably and enjoy the resort well into the evening.
              </p>
            </div>

            <div className="flex flex-col gap-[10px] items-start w-full" data-node-id="538:2998">
              <p className="font-['Lora:Medium'] font-medium text-[18px] text-[#7c510a] m-0" data-node-id="538:2999">
                WHAT&apos;S INCLUDED
              </p>
              <div className="font-['Lora:Regular'] font-normal text-[14px] text-[#4f5661] flex flex-col gap-[8px]" data-node-id="538:3000">
                {[
                  "Enjoy the entire private resort setting throughout selected overnight booking period.",
                  "Stay comfortably across six bedrooms within the private resort during your visit.",
                  "Rest comfortably overnight with your family, friends, or group together.",
                  "Make use of the private pool for swimming, relaxation, and quality time together.",
                  "Add excitement to your stay with the water slide and available recreation.",
                  "Spend time playing indoor games and enjoying recreational activities together.",
                  "Give children their own dedicated space to play and have fun.",
                  "Prepare meals using the available BBQ setup for relaxed outdoor gatherings.",
                  "Set the mood with the available music setup during your stay.",
                  "Prepare, serve, and share meals using the available dining and hall spaces.",
                  "Relax outdoors in the open areas while spending quality time together.",
                ].map((line) => (
                  <p key={line} className="m-0 flex items-start gap-[8px]">
                    <CheckCircle2 className="size-[15px] text-[#7c510a] shrink-0 mt-[5px]" />
                    <span className="leading-[24px]">{line}</span>
                  </p>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 flex flex-col gap-[24px] items-center w-full" data-node-id="538:3001">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-[16px] lg:gap-[20px] w-full items-start" data-node-id="538:3002">
              <div className="bg-white border-2 border-[#7c510a] border-solid flex flex-col gap-[8px] items-center justify-center p-[18px] rounded-[3px] text-center" data-node-id="538:3010">
                <p className="font-['Lora:Medium'] font-medium text-[17px] text-[#20242b] flex items-center justify-center gap-[6px] m-0" data-node-id="538:3011">
                  <Tag className="size-[16px] text-[#7c510a] shrink-0" />
                  <span>PRICE</span>
                </p>
                <p className="font-['Lora:Medium'] font-medium text-[#7c510a] m-0 leading-tight" data-node-id="538:3012">
                  <span className="text-[28px] sm:text-[36px] lg:text-[32px] xl:text-[46px] whitespace-nowrap">₹ 22,000</span>{" "}
                  <span className="text-[14px] whitespace-nowrap">/ Full Day</span>
                </p>
              </div>

              <div className="bg-white border-2 border-[#7c510a] border-solid flex flex-col gap-[8px] items-center justify-center p-[18px] rounded-[3px] text-center sm:mt-[36px]" data-node-id="538:3006">
                <p className="font-['Lora:Medium'] font-medium text-[17px] text-[#20242b] flex items-center justify-center gap-[6px] m-0" data-node-id="538:3007">
                  <Clock className="size-[16px] text-[#7c510a] shrink-0" />
                  <span>DURATION</span>
                </p>
                <p className="font-['Lora:Medium'] font-medium text-[26px] sm:text-[34px] lg:text-[30px] xl:text-[44px] text-[#7c510a] leading-tight whitespace-nowrap m-0" data-node-id="538:3008">
                  24 Hours
                </p>
              </div>

              <div className="bg-white border-2 border-[#7c510a] border-solid flex flex-col gap-[8px] items-center justify-center p-[18px] rounded-[3px] text-center sm:col-span-2 sm:max-w-[272px] sm:mx-auto w-full" data-node-id="538:3013">
                <p className="font-['Lora:Medium'] font-medium text-[17px] text-[#20242b] flex items-center justify-center gap-[6px] m-0" data-node-id="538:3014">
                  <Users className="size-[16px] text-[#7c510a] shrink-0" />
                  <span>GUEST CAPACITY</span>
                </p>
                <p className="font-['Lora:Medium'] font-medium text-[#7c510a] m-0 leading-tight" data-node-id="538:3015">
                  <span className="text-[14px]">Up to </span>
                  <span className="text-[32px] sm:text-[40px] lg:text-[38px] xl:text-[46px] whitespace-nowrap">25</span>{" "}
                  <span className="text-[14px]">Guests</span>
                </p>
              </div>
            </div>

            <a
              aria-label="Book overnight stay at GVK Resorts"
              href="/booking?experience=overnight-stay"
              className="bg-[#20242b] hover:bg-[#7c510a] flex items-center justify-center px-[32px] rounded-[4px] w-full sm:w-auto min-w-[245px] gvk-button-52 cursor-pointer no-underline transition-colors"
              data-node-id="538:3003"
            >
              <span className="font-['Lora:Medium'] font-medium text-[14px] text-white whitespace-nowrap" data-node-id="538:3005">
                BOOK OVERNIGHT STAY →
              </span>
            </a>
          </div>
        </div>
      </section>

      {/* BEFORE YOU BOOK */}
      <section id="before-you-book" className="gvk-container gvk-section-py flex flex-col gap-[28px] lg:gap-[32px]" data-node-id="538:3016">
        <div className="flex flex-col gap-[6px] items-start w-full" data-node-id="538:3018">
          <p className="gvk-type-eyebrow text-[#7c510a] m-0" data-node-id="538:3019">
            BEFORE YOU BOOK
          </p>
          <h2 className="gvk-type-h2 text-[#20242b] font-['Playfair_Display:Medium','Playfair_Display',Georgia,serif] font-medium m-0" data-node-id="538:3020">
            A FEW IMPORTANT DETAILS
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-[20px] lg:gap-[28px] w-full items-stretch" data-node-id="538:3021">
          {beforeYouBookItems.map((item) => (
            <div
              key={item.nodeId}
              className="gvk-hover-lift bg-white border border-[#d9dde3] border-t-2 border-t-[#7c510a] border-solid flex flex-col gap-[16px] items-start p-[24px] sm:p-[28px] lg:p-[32px] rounded-[4px] w-full"
              data-node-id={item.nodeId}
            >
              <div className="flex items-center justify-between w-full gap-[12px]">
                <div className="bg-[#f7f5ef] border border-[#e5dec9] rounded-[3px] size-[44px] flex items-center justify-center shrink-0">
                  {item.icon}
                </div>
                <span className="gvk-type-eyebrow text-[#7c510a] m-0">
                  {item.num}
                </span>
              </div>
              <div className="flex flex-col gap-[8px] items-start w-full">
                <h3 className="font-['Playfair_Display:Medium','Playfair_Display',Georgia,serif] font-medium text-[20px] sm:text-[22px] leading-[1.3] text-[#20242b] capitalize m-0">
                  {item.title}
                </h3>
                <p className="font-['Lora:Regular'] font-normal leading-[1.65] text-[14px] sm:text-[15px] text-[#4f5661] m-0 w-full">
                  {item.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* PRE-FOOTER CTA */}
      <section className="gvk-container gvk-section-py" data-node-id="538:3034">
        <div className="relative flex flex-col gap-[24px] sm:gap-[32px] min-h-[380px] sm:min-h-[480px] lg:min-h-[616px] items-center justify-center px-[24px] sm:px-[48px] lg:px-[64px] py-[48px] w-full overflow-hidden">
          <div aria-hidden className="absolute inset-0 pointer-events-none">
            <img alt="" className="w-full h-full object-cover" src={imgFrame125} loading="eager" decoding="async" />
            <div className="absolute bg-[rgba(0,0,0,0.7)] inset-0" />
          </div>

          <div className="relative z-10 flex flex-col gap-[12px] items-center justify-center text-center text-white max-w-[820px]" data-node-id="538:3035">
            <p className="gvk-type-eyebrow text-white/95 m-0" data-node-id="538:3037">
              READY TO PLAN YOUR VISIT?
            </p>
            <h2 className="gvk-type-h2 text-white m-0" data-node-id="538:3038">
              CHOOSE YOUR DATE. WE&apos;LL TAKE CARE OF THE REST.
            </h2>
            <p className="gvk-type-body-lg text-white/95 m-0" data-node-id="538:3039">
              Choose your date and book the entire resort for your group.
            </p>
          </div>

          <a
            aria-label="Book now at GVK Resorts"
            href="/booking"
            className="relative z-10 bg-white border border-solid border-white flex items-center justify-center px-[40px] sm:px-[64px] rounded-[4px] gvk-button-52 cursor-pointer no-underline shadow-md hover:shadow-lg transition-all group"
            data-node-id="538:3040"
          >
            <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#20242b] group-hover:text-[#7c510a] whitespace-nowrap transition-colors" data-node-id="538:3041">
              BOOK NOW →
            </span>
          </a>

          <p className="relative z-10 font-['Lora:Regular'] font-normal text-[12px] sm:text-[14px] tracking-[0.06em] text-white/90 text-center m-0" data-node-id="538:3042">
            SPACE TO RELAX · PLAY · CELEBRATE
          </p>
        </div>
      </section>

      <Footer dataNodeId="538:3043" />
    </div>
  );
}
