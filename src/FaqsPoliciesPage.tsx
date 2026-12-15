import React, { useState } from 'react';
import { Search, CalendarCheck, Users, UtensilsCrossed, PartyPopper, ShieldCheck, HelpCircle } from "lucide-react";
import Navbar from "./Navbar";
import Footer from "./Footer";

const assetPathPrefix = "/assets";

// Shared Assets matching Figma design
const imgFrame125 = `${assetPathPrefix}/22a1a.jpg`; // Indoor games room & pool table matching Figma
const imgGroup24 = `${assetPathPrefix}/f4b60.svg`;
const imgVector18 = `${assetPathPrefix}/d7f35.svg`;
const imgLine15 = `${assetPathPrefix}/a39dc.svg`;
const imgLine16 = `${assetPathPrefix}/3e60c.svg`;
const imgVector13 = `${assetPathPrefix}/f4b60.svg`;
const imgVector557 = `${assetPathPrefix}/8b331.svg`;
const imgVector11 = `${assetPathPrefix}/fa336.svg`;
const imgRectangle32 = `${assetPathPrefix}/96093.svg`;
const imgRectangle33 = `${assetPathPrefix}/fa58e.svg`;
const imgRectangle34 = `${assetPathPrefix}/e3449.svg`;
const imgRectangle35 = `${assetPathPrefix}/d0909.svg`;
const imgVector12 = `${assetPathPrefix}/25a7e.svg`;
const imgEllipse16 = `${assetPathPrefix}/dd108.svg`;
const imgEllipse17 = `${assetPathPrefix}/6b779.svg`;
const imgVector552 = `${assetPathPrefix}/9782e.svg`;
const imgVector556 = `${assetPathPrefix}/ff367.svg`;

// Footer Social Icons
const imgGroup319 = `${assetPathPrefix}/6b846.svg`;
const imgGroup320 = `${assetPathPrefix}/d0eef.svg`;
const imgGroup321 = `${assetPathPrefix}/50d69.svg`;
const imgGroup868 = `${assetPathPrefix}/b1ebf.svg`;

interface FaqItem {
  questionNumber: string;
  question: string;
  answer: string;
}

interface FaqCategory {
  id: string;
  categoryNumber: string;
  categoryName: string;
  description: string;
  items: FaqItem[];
}

const faqData: FaqCategory[] = [
  {
    id: "booking-availability",
    categoryNumber: "1.",
    categoryName: "BOOKING & AVAILABILITY",
    description: "Understand how availability, dates, booking details, and payments work before confirming your reservation.",
    items: [
      {
        questionNumber: "1.",
        question: "How can I book GVK Resorts?",
        answer: "You can book directly through the GVK Resorts website by selecting your preferred experience and date, checking availability, entering your details, reviewing your booking, and completing the payment."
      },
      {
        questionNumber: "2.",
        question: "How is availability checked?",
        answer: "After you select your preferred date, the system automatically checks whether GVK Resorts is available for that date."
      }
    ]
  },
  {
    id: "stay-guests",
    categoryNumber: "2.",
    categoryName: "STAY & GUESTS",
    description: "Find information about overnight stays, bedrooms, guest capacity, and group accommodation.",
    items: [
      {
        questionNumber: "1.",
        question: "How many bedrooms are available?",
        answer: "GVK Resorts has six bedrooms available for overnight stays."
      },
      {
        questionNumber: "2.",
        question: "How many guests can stay overnight?",
        answer: "The current estimated overnight capacity is approximately 15–20 guests, subject to final confirmation by the resort."
      }
    ]
  },
  {
    id: "food-dining",
    categoryNumber: "3.",
    categoryName: "FOOD & DINING",
    description: "Details regarding dining packages, catering options, and kitchen usage during your stay.",
    items: [
      {
        questionNumber: "1.",
        question: "Can outside food or catering be arranged?",
        answer: "Yes, guests are welcome to bring external catering or choose from our curated dining packages tailored for day outings, celebrations, and overnight stays."
      },
      {
        questionNumber: "2.",
        question: "Are dining hall and dining spaces available?",
        answer: "Yes, spacious indoor dining spaces and outdoor shaded dining areas are provided for families and large groups to enjoy meals together."
      }
    ]
  },
  {
    id: "celebrations-events",
    categoryNumber: "4.",
    categoryName: "CELEBRATIONS & EVENTS",
    description: "Guidelines and amenities for private birthdays, family reunions, and festive gatherings.",
    items: [
      {
        questionNumber: "1.",
        question: "What types of celebrations can be hosted at GVK Resorts?",
        answer: "The resort is ideal for private family celebrations, birthdays, anniversaries, corporate team outings, and intimate gatherings with complete exclusive property privacy."
      },
      {
        questionNumber: "2.",
        question: "Is the event lawn and stage included for events?",
        answer: "Yes, the expansive manicured event lawn with an elevated stage is available for special occasions, presentations, music, and decorative setups."
      }
    ]
  },
  {
    id: "resort-policies",
    categoryNumber: "5.",
    categoryName: "RESORT POLICIES & GUIDELINES",
    description: "Important details regarding check-in timings, property rules, and cancellation policies.",
    items: [
      {
        questionNumber: "1.",
        question: "What are the check-in and check-out timings?",
        answer: "For Day Outings, standard timings are 9:00 AM to 6:30 PM. For Overnight Stays, check-in begins at 2:00 PM and check-out is by 11:00 AM on the following day."
      },
      {
        questionNumber: "2.",
        question: "What is the cancellation and rescheduling policy?",
        answer: "Cancellations or date rescheduling can be processed when requested at least 48 to 72 hours prior to your scheduled arrival date, subject to terms and availability."
      },
      {
        questionNumber: "3.",
        question: "Are pets allowed on the property?",
        answer: "Please contact our resort team prior to booking to confirm guidelines and arrangements for pets during your stay."
      }
    ]
  }
];

export default function FaqsPoliciesPage() {
  const getCategoryIcon = (id: string, className = "size-3.5 inline-block mr-1.5 shrink-0") => {
    switch (id) {
      case "booking-availability": return <CalendarCheck className={className} />;
      case "stay-guests": return <Users className={className} />;
      case "food-dining": return <UtensilsCrossed className={className} />;
      case "celebrations-events": return <PartyPopper className={className} />;
      case "resort-policies": return <ShieldCheck className={className} />;
      default: return <HelpCircle className={className} />;
    }
  };

  // Track open questions per category (default: all open matching Figma)
  const [openItems, setOpenItems] = useState<{ [key: string]: boolean }>({
    "booking-availability-0": true,
    "booking-availability-1": true,
    "stay-guests-0": true,
    "stay-guests-1": true,
    "food-dining-0": true,
    "food-dining-1": true,
    "celebrations-events-0": true,
    "celebrations-events-1": true,
    "resort-policies-0": true,
    "resort-policies-1": true,
    "resort-policies-2": true,
  });

  const [activeCategoryFilter, setActiveCategoryFilter] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const toggleItem = (key: string) => {
    setOpenItems(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const filteredCategories = faqData.filter(category => {
    if (activeCategoryFilter !== "ALL" && category.id !== activeCategoryFilter) {
      return false;
    }
    if (!searchQuery.trim()) return true;
    const query = searchQuery.toLowerCase();
    const matchesCat = category.categoryName.toLowerCase().includes(query) ||
                       category.description.toLowerCase().includes(query);
    const matchesItems = category.items.some(
      item => item.question.toLowerCase().includes(query) || item.answer.toLowerCase().includes(query)
    );
    return matchesCat || matchesItems;
  });

  return (
    <div
      className="faqs-policies-page bg-[#fbf9f5] relative w-full overflow-hidden text-[#1e252b] min-h-screen flex flex-col"
      data-node-id="538:3198"
      data-name="FAQ & POLICIES page"
    >
      {/* 1. TOP HEADER NAVIGATION (Matching Figma 538:3199 on Light Background) */}
      <Navbar />

      {/* 2. HERO / HEADER SECTION (Matching Figma node 538:3230) */}
      <section
        className="gvk-container pt-[80px] sm:pt-[92px] md:pt-[104px] pb-[48px] lg:pb-[64px] text-center"
        data-node-id="538:3230"
      >
        <p
          className="gvk-type-eyebrow text-[#7c510a] mb-[8px] gvk-hero-anim-subtitle"
          data-node-id="538:3231"
        >
          HELP &amp; INFORMATION
        </p>
        <h1
          className="gvk-type-h1 text-[#1e252b] uppercase mb-[20px] sm:mb-[24px] lg:mb-[28px] gvk-hero-anim-title max-w-[920px] mx-auto"
          data-node-id="538:3232"
        >
          EVERYTHING YOU NEED TO KNOW BEFORE BOOKING
        </h1>
        <p
          className="gvk-type-body-lg text-[#4f5661] max-w-[780px] mx-auto gvk-hero-anim-desc"
          data-node-id="538:3233"
        >
          Find clear answers about booking, availability, stays, guests, food, celebrations, and resort policies.
        </p>

        {/* Search & Category Filter Navigation */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            document.getElementById("faq-categories")?.scrollIntoView({ behavior: "smooth" });
          }}
          className="mt-[24px] sm:mt-[28px] lg:mt-[32px] w-full max-w-[720px] mx-auto flex flex-col sm:flex-row items-center gap-[12px] gvk-hero-anim-btn"
        >
          <div className="relative w-full">
            <svg
              className="absolute left-[16px] top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-[#8c949f]"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search questions, policies, or topics..."
              className="w-full pl-[46px] pr-[16px] py-[13px] bg-white border border-[#e2ddd3] rounded-[4px] text-[15px] font-['Lora:Regular'] text-[#1e252b] placeholder-[#8c949f] focus:outline-none focus:border-[#7c510a] transition-colors shadow-xs"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-[14px] top-1/2 -translate-y-1/2 text-[12px] text-[#8c949f] hover:text-[#1e252b] p-1"
                aria-label="Clear search"
              >
                ✕
              </button>
            )}
          </div>
        </form>

        {/* Category Pills */}
        <div className="mt-[20px] flex flex-wrap items-center justify-center gap-[8px] w-full max-w-[900px] mx-auto">
          <button
            type="button"
            onClick={() => {
              setActiveCategoryFilter("ALL");
              document.getElementById("faq-categories")?.scrollIntoView({ behavior: "smooth" });
            }}
            className={`px-[16px] py-[8px] rounded-[999px] text-[13px] font-['Lora:Medium'] transition-all ${
              activeCategoryFilter === "ALL"
                ? "bg-[#1e252b] text-white shadow-xs"
                : "bg-white/80 border border-[#e2ddd3] text-[#4f5661] hover:bg-white hover:text-[#1e252b]"
            }`}
          >
            <HelpCircle className="size-3.5 inline-block mr-1.5 shrink-0" />All Topics
          </button>
          {faqData.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                setActiveCategoryFilter(cat.id);
                document.getElementById("faq-categories")?.scrollIntoView({ behavior: "smooth" });
              }}
              className={`px-[16px] py-[8px] rounded-[999px] text-[13px] font-['Lora:Medium'] transition-all ${
                activeCategoryFilter === cat.id
                  ? "bg-[#1e252b] text-white shadow-xs"
                  : "bg-white/80 border border-[#e2ddd3] text-[#4f5661] hover:bg-white hover:text-[#1e252b]"
              }`}
            >
              {getCategoryIcon(cat.id)}{cat.categoryName}
            </button>
          ))}
        </div>
      </section>

      {/* 3. MAIN FAQS & POLICIES CONTENT (Matching Figma Typography & Layout) */}
      <main id="faq-categories" className="gvk-container pt-0 pb-[52px] sm:pb-[68px] lg:pb-[80px]">
        {filteredCategories.length === 0 ? (
          <div className="bg-white border border-[#e8e4db] rounded-[4px] p-[48px] text-center my-[32px]">
            <p className="font-['Lora:SemiBold'] text-[20px] text-[#1e252b] mb-[8px]">
              No questions found
            </p>
            <p className="font-['Lora:Regular'] text-[15px] text-[#6b7280] mb-[20px]">
              We couldn't find any questions matching "{searchQuery}".
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setActiveCategoryFilter("ALL");
              }}
              className="px-[24px] py-[10px] bg-[#20242b] hover:bg-[#7c510a] text-white text-[14px] font-['Lora:Medium'] rounded-[2px] transition-colors cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          filteredCategories.map((category) => (
            <div
              key={category.id}
              className="mb-[56px] last:mb-[16px]"
              data-node-id={`category-${category.id}`}
            >
              {/* Category Title: 1.BOOKING & AVAILABILITY / 2. STAY & GUESTS */}
              <h2
                className="faq-category-title font-['Lora:SemiBold'] font-semibold text-[18px] text-[color:var(--brown-accent,#7c510a)] uppercase tracking-[0.03em] mb-[8px]"
                data-faq-category-title
              >
                <span className="inline-flex items-center gap-[8px]">{getCategoryIcon(category.id, "size-5 text-[#7c510a] shrink-0")}{category.categoryNumber} {category.categoryName}</span>
              </h2>

              {/* Category Description */}
              <p
                className="faq-category-desc font-['Lora:Regular'] font-normal text-[14px] text-[#4f5661] leading-[1.6] mb-[24px]"
                data-faq-category-desc
              >
                {category.description}
              </p>

              {/* Questions in Category */}
              <div className="flex flex-col gap-[20px]">
                {category.items.map((item, idx) => {
                  const key = `${category.id}-${idx}`;
                  const isOpen = !!openItems[key];
                  return (
                    <div
                      key={idx}
                      className="bg-white/90 border border-[#e8e4db] rounded-[3px] p-[20px] sm:p-[24px] transition-all hover:border-[#cfc6b6] shadow-2xs"
                    >
                      <button
                        type="button"
                        onClick={() => toggleItem(key)}
                        className="w-full flex items-start justify-between text-left gap-[16px] cursor-pointer group"
                        aria-expanded={isOpen}
                      >
                        <h3
                          className="faq-question font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b] group-hover:text-[#7c510a] transition-colors leading-[1.4]"
                          data-faq-question
                        >
                          {item.questionNumber} {item.question}
                        </h3>
                        <span
                          className={`shrink-0 w-[24px] h-[24px] rounded-full flex items-center justify-center text-[18px] text-[#7c510a] bg-[#fbf9f5] border border-[#e2ddd3] transition-transform duration-300 ${
                            isOpen ? "rotate-45" : ""
                          }`}
                          aria-hidden="true"
                        >
                          +
                        </span>
                      </button>

                      {isOpen && (
                        <div className="mt-[14px] pt-[14px] border-t border-[#f0ede6] transition-all">
                          <p
                            className="faq-answer font-['Lora:Regular'] font-normal text-[14px] text-[#4f5661] leading-[1.7] max-w-[78ch]"
                            data-faq-answer
                          >
                            {item.answer}
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))
        )}

        {/* Quick Help / Inquiry Card */}
        <div className="mt-[64px] bg-[#f4efe5] border border-[#ded5c5] rounded-[4px] p-[32px] sm:p-[40px] flex flex-col md:flex-row items-center justify-between gap-[24px]">
          <div className="flex items-start gap-[16px]"><HelpCircle className="size-6 text-[#7c510a] shrink-0 mt-1" /><div>
            <p className="font-['Lora:SemiBold'] text-[18px] text-[#1e252b] mb-[6px]">
              Have a question that isn't answered here?
            </p>
            <p className="font-['Lora:Regular'] text-[15px] text-[#5c6470] leading-[1.6]">
              Our resort coordinators are available daily to assist with custom booking questions, dates, and group pricing.
            </p>
          </div></div>
          <a
            href="/contact"
            className="shrink-0 bg-[#20242b] hover:bg-[#7c510a] text-white px-[28px] py-[14px] rounded-[2px] font-['Lora:Medium'] text-[14px] tracking-wide transition-all shadow-sm no-underline whitespace-nowrap"
          >
            CONTACT OUR TEAM →
          </a>
        </div>
      </main>

      {/* 4. CTA BANNER SECTION (Matching Figma node 538:3034 / Pool Table Background) */}
      <section
        className="gvk-container pt-0 pb-[52px] sm:pb-[68px] lg:pb-[80px]"
        data-node-id="538:3290"
      >
        <div className="relative overflow-hidden min-h-[380px] sm:min-h-[480px] md:min-h-[616px] flex flex-col items-center justify-center text-center px-[24px] sm:px-[48px] md:px-[64px] py-[48px] shadow-lg">
          {/* Background image & dark overlay */}
          <div aria-hidden className="absolute inset-0 pointer-events-none">
            <img
              alt="GVK Resorts Recreation & Pool Table"
              className="absolute max-w-none object-cover size-full inset-0"
              src={imgFrame125}
            />
            <div className="absolute bg-[rgba(0,0,0,0.72)] inset-0 backdrop-blur-[0.5px]" />
          </div>

          {/* Banner Content */}
          <div className="relative z-10 flex flex-col items-center gap-[16px] max-w-[800px] text-white">
            <p className="gvk-type-eyebrow text-[#e8dac7] mb-[2px]">
              READY TO PLAN YOUR VISIT?
            </p>
            <h2 className="gvk-type-h2 text-white uppercase m-0">
              FIND YOUR DATE AND GET STARTED
            </h2>
            <p className="gvk-type-body-lg text-[#e2ddd3] max-w-[620px] m-0">
              Choose your date and book the entire resort for your group.
            </p>

            {/* CTA Button: White background with bronze text & smooth hover */}
            <div className="mt-[16px] mb-[12px]">
              <a
                href="/booking"
                className="inline-flex bg-white border border-solid border-white items-center justify-center px-[48px] sm:px-[64px] py-[16px] rounded-[4px] gvk-button-52 no-underline transition-all duration-300 shadow-md hover:shadow-xl hover:-translate-y-0.5 cursor-pointer group"
                data-node-id="538:3295"
              >
                <p className="font-['Lora:Medium'] font-medium text-[14px] text-[#20242b] group-hover:text-[#7c510a] whitespace-nowrap leading-none transition-colors">
                  BOOK NOW →
                </p>
              </a>
            </div>

            <p className="font-['Lora:Regular'] text-[12px] sm:text-[13px] tracking-[0.25em] text-[#d6cdbf] uppercase opacity-90 mt-[4px]">
              SPACE TO RELAX · PLAY · CELEBRATE
            </p>
          </div>
        </div>
      </section>

      {/* 5. DARK FOOTER (Matching Standard GVK Footer Across Site) */}
      <Footer className="relative" dataNodeId="538:3300" />
    </div>
  );
}
