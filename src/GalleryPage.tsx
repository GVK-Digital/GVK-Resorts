import React, { useState, useEffect, useMemo } from 'react';
import Navbar from "./Navbar";
import Footer from "./Footer";
import { createPortal } from 'react-dom';

const assetPathPrefix = "/assets";

// High-Resolution Images matching Figma Gallery design (node 538:2171) & user specifications
const imgHeroBg = "https://ik.imagekit.io/shiva789/Resorts_website/assets/experience-couples.jpg?updatedAt=1796280972012"; // High-res sunset poolside view
const imgOutside1 = "https://ik.imagekit.io/shiva789/Resorts_website/assets/c88e0.jpg?updatedAt=1796280968749"; // Row 1 Left: Cottage gravel pathway
const imgOutside2 = "https://ik.imagekit.io/shiva789/Resorts_website/assets/540bb.jpg?updatedAt=1796280967449"; // Row 1 Right: Illuminated dusk villas & pool
const imgPool1 = "https://ik.imagekit.io/shiva789/Resorts_website/assets/82587.jpg?updatedAt=1796280967011"; // Row 2 Left: Poolside with sun lounger beds
const imgOutside3 = "https://ik.imagekit.io/shiva789/Resorts_website/assets/0f837.jpg?updatedAt=1796280966203"; // Row 2 Right: Architectural triangular A-frame villa
const imgCelebration1 = "https://ik.imagekit.io/shiva789/Resorts_website/assets/experience-team-outing.jpg?updatedAt=1796280972675"; // Row 3 Panorama: Evening lawn celebration with stage, presentation screen & guests
const imgCelebration2 = "https://ik.imagekit.io/shiva789/Resorts_website/assets/ee01a.jpg?updatedAt=1796280971980"; // Row 4 Col 1: Grand wedding celebration mandap setup on lawn with warm lighting
const imgKids1 = "https://ik.imagekit.io/shiva789/Resorts_website/assets/facility-kids-recreation.jpg?updatedAt=1796280973451"; // Row 4 Col 2: Kids playground with yellow slide & rocking horse
const imgPool2 = "https://ik.imagekit.io/shiva789/Resorts_website/assets/facility-water-slide.jpg?updatedAt=1796280973510"; // Row 4 Col 3: Pool & water slide recreation
const imgStay1 = "https://ik.imagekit.io/shiva789/Resorts_website/assets/facility-guest-rooms.jpg?updatedAt=1796280973146"; // Row 5 Left: Luxury bedroom suite with garden view
const imgOutside4 = "https://ik.imagekit.io/shiva789/Resorts_website/assets/gallery-sunny-lawn.jpg?updatedAt=1796280973734"; // Row 5 Right: Sunny garden lawn with outdoor seating & palm trees
const imgCtaBg = "https://ik.imagekit.io/shiva789/Resorts_website/assets/c88e0.jpg?updatedAt=1796280968749"; // Pre-footer CTA: Outdoor cottage & garden pathway view

// Shared SVG Vector Assets from project
const imgGroup25 = `${assetPathPrefix}/ae5bc.svg`;
const imgVector21 = `${assetPathPrefix}/11b77.svg`;
const imgLine17 = `${assetPathPrefix}/bd251.svg`;
const imgLine18 = `${assetPathPrefix}/b2877.svg`;
const imgVector16 = `${assetPathPrefix}/95049.svg`;
const imgVector558 = `${assetPathPrefix}/44ef7.svg`;
const imgVector17 = `${assetPathPrefix}/feedc.svg`;
const imgVector22 = `${assetPathPrefix}/064c0.svg`;
const imgGroup319 = `${assetPathPrefix}/6b846.svg`;
const imgGroup320 = `${assetPathPrefix}/d0eef.svg`;
const imgGroup321 = `${assetPathPrefix}/50d69.svg`;
const imgGroup868 = `${assetPathPrefix}/b1ebf.svg`;

type Category = 'ALL' | 'OUTSIDE VIEW' | 'POOL' | 'STAY' | 'CELEBRATIONS' | 'KIDS PLAY';

interface GalleryItem {
  id: string;
  category: Category;
  caption: string;
  alt: string;
  src: string;
  rowPos: string;
}

const galleryItems: GalleryItem[] = [
  {
    id: 'g-1',
    category: 'OUTSIDE VIEW',
    caption: 'OUTSIDE VIEW',
    alt: 'Cottage pathway and landscaped greenery at GVK Resorts',
    src: imgOutside1,
    rowPos: 'Row 1 Left'
  },
  {
    id: 'g-2',
    category: 'OUTSIDE VIEW',
    caption: 'OUTSIDE VIEW',
    alt: 'Illuminated villas, green lawn, and pool during sunset',
    src: imgOutside2,
    rowPos: 'Row 1 Right'
  },
  {
    id: 'g-3',
    category: 'POOL',
    caption: 'POOL',
    alt: 'Resort swimming pool with sun loungers and clubhouse',
    src: imgPool1,
    rowPos: 'Row 2 Left'
  },
  {
    id: 'g-4',
    category: 'OUTSIDE VIEW',
    caption: 'OUTSIDE VIEW',
    alt: 'Triangular A-frame villa with cottage porch and palm trees',
    src: imgOutside3,
    rowPos: 'Row 2 Right'
  },
  {
    id: 'g-5',
    category: 'CELEBRATIONS',
    caption: 'CELEBRATIONS',
    alt: 'Evening lawn celebration with outdoor stage, projector screen, and seated guests',
    src: imgCelebration1,
    rowPos: 'Row 3 Panorama'
  },
  {
    id: 'g-6',
    category: 'CELEBRATIONS',
    caption: 'CELEBRATIONS',
    alt: 'Grand wedding celebration mandap with warm ambient lighting',
    src: imgCelebration2,
    rowPos: 'Row 4 Col 1'
  },
  {
    id: 'g-7',
    category: 'KIDS PLAY',
    caption: 'KIDS PLAY',
    alt: 'Kids recreation playground with yellow slide, swings, and see-saw',
    src: imgKids1,
    rowPos: 'Row 4 Col 2'
  },
  {
    id: 'g-8',
    category: 'POOL',
    caption: 'POOL',
    alt: 'Swimming pool recreation and water slide at GVK Resorts',
    src: imgPool2,
    rowPos: 'Row 4 Col 3'
  },
  {
    id: 'g-9',
    category: 'STAY',
    caption: 'STAY',
    alt: 'Heritage bedroom suite interior with double bed and garden view windows',
    src: imgStay1,
    rowPos: 'Row 5 Left'
  },
  {
    id: 'g-10',
    category: 'OUTSIDE VIEW',
    caption: 'OUTSIDE VIEW',
    alt: 'Serene garden lawn with outdoor seating under towering palms',
    src: imgOutside4,
    rowPos: 'Row 5 Right'
  }
];

export default function GalleryPage() {
  const [activeCategory, setActiveCategory] = useState<Category>('ALL');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const categories: Category[] = ['ALL', 'OUTSIDE VIEW', 'POOL', 'STAY', 'CELEBRATIONS', 'KIDS PLAY'];

  const filteredItems = useMemo(() => {
    if (activeCategory === 'ALL') return galleryItems;
    return galleryItems.filter(item => item.category === activeCategory);
  }, [activeCategory]);

  // Keyboard navigation for lightbox
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (lightboxIndex === null) return;
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) => (prev !== null ? (prev + 1) % filteredItems.length : null));
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) => (prev !== null ? (prev - 1 + filteredItems.length) % filteredItems.length : null));
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxIndex, filteredItems]);

  // Prevent background scroll when lightbox is open
  useEffect(() => {
    if (lightboxIndex !== null) {
      document.body.classList.add('gvk-drawer-open');
    } else {
      document.body.classList.remove('gvk-drawer-open');
    }
    return () => document.body.classList.remove('gvk-drawer-open');
  }, [lightboxIndex]);

  // Recalibrate layout and motion reveals when category filter changes
  useEffect(() => {
    window.dispatchEvent(new Event('scroll'));
    const t1 = setTimeout(() => {
      window.dispatchEvent(new Event('resize'));
      window.dispatchEvent(new Event('scroll'));
    }, 40);
    const t2 = setTimeout(() => {
      window.dispatchEvent(new Event('scroll'));
    }, 140);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [activeCategory]);

  return (
    <div className="gallery-page bg-[#f7f5ef] relative w-full flex flex-col" data-node-id="538:2171" data-name="Gallery page">
      {/* Top Header / Navigation Bar */}
      <Navbar />

      {/* =========================================================================
          HERO SECTION (node 538:2172)
          ========================================================================= */}
      <header className="relative min-h-[560px] sm:min-h-[640px] lg:min-h-[820px] w-full flex flex-col items-center justify-center overflow-hidden pt-[88px] sm:pt-[116px] lg:pt-[100px] pb-[56px] sm:pb-[48px] px-[var(--container-px)]" data-node-id="538:2172">
        <div aria-hidden className="absolute inset-0 pointer-events-none gvk-hero-background isolate">
          <div className="absolute inset-0 z-0 overflow-hidden">
            <img
              alt="GVK Resorts Couple Poolside Escape"
              className="w-full h-full object-cover"
              src={imgHeroBg}
              fetchPriority="high"
              loading="eager"
            />
          </div>
          <div
            className="absolute inset-0 z-[1] bg-[rgba(0,0,0,0.68)]"
            style={{
              background:
                "linear-gradient(180deg, rgba(0, 0, 0, 0.74) 0%, rgba(0, 0, 0, 0.64) 50%, rgba(0, 0, 0, 0.74) 100%)",
              transform: "translateZ(0)",
            }}
          />
        </div>

        {/* Hero Centered Content (node 538:2200) */}
        <div className="relative flex flex-col gap-[20px] sm:gap-[24px] lg:gap-[32px] items-center justify-center max-w-[1100px] w-full mx-auto text-center z-10" data-node-id="538:2200">
          <div className="flex flex-col gap-[8px] items-center justify-center w-full">
            <p className="gvk-type-eyebrow text-white/95 gvk-hero-anim-subtitle m-0" data-node-id="538:2201">
              A GLIMPSE OF GVK RESORTS
            </p>
            <h1 className="gvk-type-hero text-white uppercase m-0 gvk-hero-anim-title [text-wrap:normal]" data-node-id="538:2202">
              <span className="md:whitespace-nowrap">WHERE MOMENTS COME</span>{" "}
              <span className="md:block md:whitespace-nowrap">ALIVE</span>
            </h1>
          </div>
          <p className="gvk-type-body-lg text-white/95 max-w-[720px] m-0 gvk-hero-anim-desc" data-node-id="538:2203">
            Explore the resort through a collection of images showcasing its spaces, surroundings, accommodation, recreation, and gathering areas.
          </p>
          <div className="flex items-center justify-center gvk-hero-anim-btn">
            <a href="/booking" className="bg-white border border-solid border-white flex items-center justify-center px-[28px] sm:px-[32px] rounded-[4px] no-underline gvk-button-52 shadow-md hover:shadow-lg transition-all group" data-node-id="538:2204">
              <span className="font-['Lora:Medium'] font-medium text-[#20242b] group-hover:text-[#7c510a] text-[13px] sm:text-[14px] uppercase whitespace-nowrap transition-colors">
                BOOK YOUR STAY →
              </span>
            </a>
          </div>
        </div>
      </header>

      {/* =========================================================================
          INTERACTIVE CATEGORY FILTER PILLS BAR (node 538:2210)
          ========================================================================= */}
      <nav aria-label="Gallery Categories" className="gvk-container pt-[52px] sm:pt-[68px] lg:pt-[80px] pb-[24px] lg:pb-[36px] flex justify-center items-center" data-node-id="538:2210">
        <div className="flex flex-wrap gap-[10px] sm:gap-[14px] items-center justify-center w-full">
          {categories.map((cat) => {
            const isActive = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`transition-all duration-300 px-[18px] sm:px-[24px] py-[10px] rounded-[999px] text-[12px] font-['Lora:Medium'] tracking-[1.4px] uppercase cursor-pointer ${
                  isActive
                    ? 'bg-[#20242b] text-white border border-[#20242b] shadow-sm scale-105'
                    : 'bg-white text-[#20242b] border border-[#d9dde3] hover:border-[#7c510a] hover:bg-[#faf8f2]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </nav>

      {/* =========================================================================
          PHOTO GALLERY GRID CONTAINER (node 538:2220)
          ========================================================================= */}
      <section className="gvk-container flex flex-col gap-[20px] sm:gap-[28px] lg:gap-[36px] mt-0 pb-[52px] sm:pb-[68px] lg:pb-[80px]" data-node-id="538:2220">
        {activeCategory === 'ALL' ? (
          /* Editorial 5-Row Responsive Grid Layout */
          <>
            {/* ROW 1: Narrow Left (5 cols) + Wide Right (7 cols) */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-[20px] lg:gap-[32px] w-full">
              <div
                onClick={() => setLightboxIndex(0)}
                className="md:col-span-5 relative aspect-[4/3] md:aspect-auto md:h-[380px] lg:h-[460px] xl:h-[500px] overflow-hidden group cursor-pointer shadow-sm hover:shadow-xl transition-all duration-500"
                data-node-id="538:2221"
                data-gallery-card="true"
              >
                <img
                  src={imgOutside1}
                  alt={galleryItems[0].alt}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent opacity-80 group-hover:opacity-90 transition-opacity pointer-events-none" />
                <div className="absolute bottom-[20px] left-[20px] pointer-events-none">
                  <span className="font-['Lora:SemiBold'] text-[13px] tracking-[2px] text-white uppercase drop-shadow-md">
                    OUTSIDE VIEW
                  </span>
                </div>
              </div>

              <div
                onClick={() => setLightboxIndex(1)}
                className="md:col-span-7 relative aspect-[4/3] md:aspect-auto md:h-[380px] lg:h-[460px] xl:h-[500px] overflow-hidden group cursor-pointer shadow-sm hover:shadow-xl transition-all duration-500"
                data-node-id="538:2222"
                data-gallery-card="true"
              >
                <img
                  src={imgOutside2}
                  alt={galleryItems[1].alt}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent opacity-80 group-hover:opacity-90 transition-opacity pointer-events-none" />
                <div className="absolute bottom-[20px] left-[20px] pointer-events-none">
                  <span className="font-['Lora:SemiBold'] text-[13px] tracking-[2px] text-white uppercase drop-shadow-md">
                    OUTSIDE VIEW
                  </span>
                </div>
              </div>
            </div>

            {/* ROW 2: Equal Split (Pool Left + Cottage Right) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-[20px] lg:gap-[32px] w-full">
              <div
                onClick={() => setLightboxIndex(2)}
                className="relative aspect-[4/3] md:aspect-auto md:h-[360px] lg:h-[400px] xl:h-[440px] overflow-hidden group cursor-pointer shadow-sm hover:shadow-xl transition-all duration-500"
                data-node-id="538:2223"
                data-gallery-card="true"
              >
                <img
                  src={imgPool1}
                  alt={galleryItems[2].alt}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent opacity-80 group-hover:opacity-90 transition-opacity pointer-events-none" />
                <div className="absolute bottom-[20px] left-[20px] pointer-events-none">
                  <span className="font-['Lora:SemiBold'] text-[13px] tracking-[2px] text-white uppercase drop-shadow-md">
                    POOL
                  </span>
                </div>
              </div>

              <div
                onClick={() => setLightboxIndex(3)}
                className="relative aspect-[4/3] md:aspect-auto md:h-[360px] lg:h-[400px] xl:h-[440px] overflow-hidden group cursor-pointer shadow-sm hover:shadow-xl transition-all duration-500"
                data-node-id="538:2224"
                data-gallery-card="true"
              >
                <img
                  src={imgOutside3}
                  alt={galleryItems[3].alt}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent opacity-80 group-hover:opacity-90 transition-opacity pointer-events-none" />
                <div className="absolute bottom-[20px] left-[20px] pointer-events-none">
                  <span className="font-['Lora:SemiBold'] text-[13px] tracking-[2px] text-white uppercase drop-shadow-md">
                    OUTSIDE VIEW
                  </span>
                </div>
              </div>
            </div>

            {/* ROW 3: Full-Width Feature Panorama */}
            <div
              onClick={() => setLightboxIndex(4)}
              className="relative w-full aspect-[16/10] sm:aspect-[16/9] lg:aspect-auto lg:h-[480px] xl:h-[520px] overflow-hidden group cursor-pointer shadow-sm hover:shadow-xl transition-all duration-500"
              data-node-id="538:2225"
              data-gallery-card="true"
            >
              <img
                src={imgCelebration1}
                alt={galleryItems[4].alt}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-85 group-hover:opacity-95 transition-opacity pointer-events-none" />
              <div className="absolute bottom-[24px] left-[24px] pointer-events-none">
                <span className="font-['Lora:SemiBold'] text-[14px] tracking-[2px] text-white uppercase drop-shadow-md">
                  CELEBRATIONS
                </span>
              </div>
            </div>

            {/* ROW 4: 3-Column Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-[20px] lg:gap-[32px] w-full">
              <div
                onClick={() => setLightboxIndex(5)}
                className="relative aspect-[4/3] lg:aspect-auto lg:h-[340px] xl:h-[380px] overflow-hidden group cursor-pointer shadow-sm hover:shadow-xl transition-all duration-500"
                data-node-id="538:2226"
                data-gallery-card="true"
              >
                <img
                  src={imgCelebration2}
                  alt={galleryItems[5].alt}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent opacity-80 group-hover:opacity-90 transition-opacity pointer-events-none" />
                <div className="absolute bottom-[20px] left-[20px] pointer-events-none">
                  <span className="font-['Lora:SemiBold'] text-[13px] tracking-[2px] text-white uppercase drop-shadow-md">
                    CELEBRATIONS
                  </span>
                </div>
              </div>

              <div
                onClick={() => setLightboxIndex(6)}
                className="relative aspect-[4/3] lg:aspect-auto lg:h-[340px] xl:h-[380px] overflow-hidden group cursor-pointer shadow-sm hover:shadow-xl transition-all duration-500"
                data-node-id="538:2227"
                data-gallery-card="true"
              >
                <img
                  src={imgKids1}
                  alt={galleryItems[6].alt}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent opacity-80 group-hover:opacity-90 transition-opacity pointer-events-none" />
                <div className="absolute bottom-[20px] left-[20px] pointer-events-none">
                  <span className="font-['Lora:SemiBold'] text-[13px] tracking-[2px] text-white uppercase drop-shadow-md">
                    KIDS PLAY
                  </span>
                </div>
              </div>

              <div
                onClick={() => setLightboxIndex(7)}
                className="sm:col-span-2 lg:col-span-1 relative aspect-[4/3] lg:aspect-auto lg:h-[340px] xl:h-[380px] overflow-hidden group cursor-pointer shadow-sm hover:shadow-xl transition-all duration-500"
                data-node-id="538:2228"
                data-gallery-card="true"
              >
                <img
                  src={imgPool2}
                  alt={galleryItems[7].alt}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent opacity-80 group-hover:opacity-90 transition-opacity pointer-events-none" />
                <div className="absolute bottom-[20px] left-[20px] pointer-events-none">
                  <span className="font-['Lora:SemiBold'] text-[13px] tracking-[2px] text-white uppercase drop-shadow-md">
                    POOL
                  </span>
                </div>
              </div>
            </div>

            {/* ROW 5: Wide Left (7 cols) + Narrow Right (5 cols) */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-[20px] lg:gap-[32px] w-full">
              <div
                onClick={() => setLightboxIndex(8)}
                className="md:col-span-7 relative aspect-[4/3] md:aspect-auto md:h-[360px] lg:h-[420px] xl:h-[460px] overflow-hidden group cursor-pointer shadow-sm hover:shadow-xl transition-all duration-500"
                data-node-id="538:2229"
                data-gallery-card="true"
              >
                <img
                  src={imgStay1}
                  alt={galleryItems[8].alt}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent opacity-80 group-hover:opacity-90 transition-opacity pointer-events-none" />
                <div className="absolute bottom-[20px] left-[20px] pointer-events-none">
                  <span className="font-['Lora:SemiBold'] text-[13px] tracking-[2px] text-white uppercase drop-shadow-md">
                    STAY
                  </span>
                </div>
              </div>

              <div
                onClick={() => setLightboxIndex(9)}
                className="md:col-span-5 relative aspect-[4/3] md:aspect-auto md:h-[360px] lg:h-[420px] xl:h-[460px] overflow-hidden group cursor-pointer shadow-sm hover:shadow-xl transition-all duration-500"
                data-node-id="538:2230"
                data-gallery-card="true"
              >
                <img
                  src={imgOutside4}
                  alt={galleryItems[9].alt}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent opacity-80 group-hover:opacity-90 transition-opacity pointer-events-none" />
                <div className="absolute bottom-[20px] left-[20px] pointer-events-none">
                  <span className="font-['Lora:SemiBold'] text-[13px] tracking-[2px] text-white uppercase drop-shadow-md">
                    OUTSIDE VIEW
                  </span>
                </div>
              </div>
            </div>
          </>
        ) : (
          /* Responsive Balanced Card Grid for Filtered Views */
          <div className={`grid gap-[20px] lg:gap-[32px] w-full ${filteredItems.length === 1 ? 'grid-cols-1 max-w-[800px] mx-auto' : filteredItems.length === 2 ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'}`}>
            {filteredItems.map((item, idx) => (
              <div
                key={item.id}
                onClick={() => setLightboxIndex(idx)}
                data-gallery-card="true"
                className="relative aspect-[4/3] sm:aspect-auto sm:h-[360px] lg:h-[440px] overflow-hidden group cursor-pointer shadow-sm hover:shadow-xl transition-all duration-500"
              >
                <img
                  src={item.src}
                  alt={item.alt}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/15 transition-colors duration-300 pointer-events-none" />
              </div>
            ))}
          </div>
        )}
      </section>

      {/* =========================================================================
          PRE-FOOTER CTA SECTION (node 538:2240)
          ========================================================================= */}
      <section className="gvk-container pt-0 pb-[52px] sm:pb-[68px] lg:pb-[80px]" data-node-id="538:2240">
        <div className="relative w-full min-h-[380px] sm:min-h-[460px] lg:min-h-[520px] overflow-hidden shadow-md flex items-center justify-center">
          <div aria-hidden className="absolute inset-0 pointer-events-none">
            <img
              alt="Experience GVK Resorts"
              className="w-full h-full object-cover"
              src={imgCtaBg}
            />
            <div className="absolute inset-0 bg-[rgba(18,12,6,0.72)] backdrop-blur-[1px]" />
          </div>

          <div className="relative z-10 flex flex-col items-center justify-center text-center px-[24px] sm:px-[48px] py-[48px] gap-[20px] sm:gap-[24px] max-w-[900px]">
            <p className="gvk-type-eyebrow text-white/95 m-0">
              READY TO EXPERIENCE GVK?
            </p>
            <h2 className="gvk-type-h2 text-white uppercase m-0">
              TURN THE VIEW INTO A REAL EXPERIENCE
            </h2>
            <p className="gvk-type-body-lg text-white/95 max-w-[680px] m-0">
              You’ve seen the spaces. Now choose your experience, select your date, and make your plans at GVK Resorts.
            </p>

            <div className="pt-[8px] flex flex-col items-center gap-[16px]">
              <a
                href="/booking"
                className="bg-white border border-solid border-white inline-flex items-center justify-center px-[36px] rounded-[4px] no-underline gvk-button-52 shadow-lg transition-transform group"
              >
                <span className="font-['Lora:Medium'] font-medium text-[#20242b] group-hover:text-[#7c510a] text-[14px] tracking-[1px] uppercase leading-none transition-colors">
                  BOOK NOW →
                </span>
              </a>
              <span className="font-['Lora:Medium'] text-[12px] tracking-[2.5px] text-white/75 uppercase">
                SPACE TO RELAX · PLAY · CELEBRATE
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          FOOTER SECTION (node 538:2250)
          ========================================================================= */}
      <Footer className="relative" dataNodeId="538:2250" />

      {/* =========================================================================
          NATIVE VIEWPORT FULLSCREEN LIGHTBOX MODAL (PORTAL)
          ========================================================================= */}
      {typeof document !== 'undefined' && lightboxIndex !== null && filteredItems[lightboxIndex] && createPortal(
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Image preview"
          className="fixed inset-0 z-[999999] bg-black/95 backdrop-blur-md flex flex-col items-center justify-between p-[16px] md:p-[28px]"
          onClick={() => setLightboxIndex(null)}
        >
          {/* Top Bar with Brand & Close Button */}
          <div className="w-full flex items-center justify-between z-50 px-[8px]">
            <div className="flex items-center gap-[12px]">
              <span className="text-white/90 font-['Lora:Medium'] text-[15px]">
                GVK Resorts Gallery
              </span>
            </div>

            <div className="flex items-center gap-[16px]">
              <span className="text-[13px] text-white/70 font-mono tracking-wider">
                {lightboxIndex + 1} / {filteredItems.length}
              </span>
              <button
                type="button"
                className="text-white/80 hover:text-white text-[24px] cursor-pointer bg-white/10 hover:bg-white/20 rounded-full w-[44px] h-[44px] flex items-center justify-center transition-all border border-white/20"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIndex(null);
                }}
                aria-label="Close lightbox"
              >
                ✕
              </button>
            </div>
          </div>

          {/* Center Stage with Prev, Image, Next */}
          <div className="relative flex-1 w-full flex items-center justify-center my-[12px]" onClick={(e) => e.stopPropagation()}>
            {/* Prev Button */}
            <button
              type="button"
              className="absolute left-[8px] md:left-[24px] top-1/2 -translate-y-1/2 text-white/90 hover:text-white cursor-pointer z-50 bg-black/40 hover:bg-black/70 border border-white/20 rounded-full w-[48px] h-[48px] md:w-[56px] md:h-[56px] flex items-center justify-center transition-all text-[24px]"
              onClick={(e) => {
                e.stopPropagation();
                setLightboxIndex((lightboxIndex - 1 + filteredItems.length) % filteredItems.length);
              }}
              aria-label="Previous image"
            >
              ←
            </button>

            {/* Main Image */}
            <div className="max-w-[88vw] max-h-[72vh] flex items-center justify-center">
              <img
                src={filteredItems[lightboxIndex].src}
                alt={filteredItems[lightboxIndex].alt}
                className="max-w-[86vw] max-h-[70vh] object-contain shadow-2xl select-none"
              />
            </div>

            {/* Next Button */}
            <button
              type="button"
              className="absolute right-[8px] md:right-[24px] top-1/2 -translate-y-1/2 text-white/90 hover:text-white cursor-pointer z-50 bg-black/40 hover:bg-black/70 border border-white/20 rounded-full w-[48px] h-[48px] md:w-[56px] md:h-[56px] flex items-center justify-center transition-all text-[24px]"
              onClick={(e) => {
                e.stopPropagation();
                setLightboxIndex((lightboxIndex + 1) % filteredItems.length);
              }}
              aria-label="Next image"
            >
              →
            </button>
          </div>

          {/* Bottom Bar with Caption & Filmstrip */}
          <div className="w-full max-w-[900px] flex flex-col items-center gap-[12px] z-50" onClick={(e) => e.stopPropagation()}>
            <p className="text-[14px] md:text-[15px] font-['Lora:Regular'] text-[#f5ebd7] text-center m-0 max-w-[700px]">
              {filteredItems[lightboxIndex].alt}
            </p>

            {/* Thumbnail Filmstrip */}
            <div className="flex items-center gap-[8px] overflow-x-auto max-w-full py-[4px] px-[8px]">
              {filteredItems.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  className={`relative w-[54px] h-[40px] md:w-[68px] md:h-[48px] overflow-hidden shrink-0 transition-all border-2 cursor-pointer ${
                    idx === lightboxIndex ? 'border-[#ffc881] scale-105 opacity-100' : 'border-transparent opacity-50 hover:opacity-80'
                  }`}
                >
                  <img src={item.src} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
