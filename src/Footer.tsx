import React from "react";
import { MapPin, Phone, Mail } from "lucide-react";

const assetPathPrefix = "/assets";
const imgGroup24 = `${assetPathPrefix}/11e3b.svg`;
const imgVector18 = `${assetPathPrefix}/11b77.svg`;
const imgLine15 = `${assetPathPrefix}/bd251.svg`;
const imgLine16 = `${assetPathPrefix}/b2877.svg`;
const imgVector13 = `${assetPathPrefix}/95049.svg`;
const imgVector557 = `${assetPathPrefix}/44ef7.svg`;
const imgVector11 = `${assetPathPrefix}/feedc.svg`;
const imgRectangle41 = `${assetPathPrefix}/9739d.svg`;
const imgRectangle42 = `${assetPathPrefix}/98714.svg`;
const imgRectangle43 = `${assetPathPrefix}/24062.svg`;
const imgRectangle44 = `${assetPathPrefix}/d87c8.svg`;
const imgVector12 = `${assetPathPrefix}/064c0.svg`;
const imgGroup1114 = `${assetPathPrefix}/71b92.svg`;
const imgVector = `${assetPathPrefix}/4b43c.svg`;
const imgVector1 = `${assetPathPrefix}/0ce58.svg`;
const imgVector2 = `${assetPathPrefix}/54ca5.svg`;
const imgVector3 = `${assetPathPrefix}/a0f5c.svg`;
const imgVector4 = `${assetPathPrefix}/90329.svg`;
const imgVector5 = `${assetPathPrefix}/f34df.svg`;
const imgVector6 = `${assetPathPrefix}/d30b1.svg`;
const imgVector7 = `${assetPathPrefix}/564f4.svg`;
const imgVector553 = `${assetPathPrefix}/fc634.svg`;
const imgGroup1122 = `${assetPathPrefix}/15852.svg`;
const imgSvgRepoIconCarrier = `${assetPathPrefix}/2b85c.svg`;
const imgVector19 = `${assetPathPrefix}/e9069.svg`;
const imgGroup1123 = `${assetPathPrefix}/8faea.svg`;
const imgVector544 = `${assetPathPrefix}/b58ec.svg`;
const imgVector8 = `${assetPathPrefix}/3e69d.svg`;
const imgVector9 = `${assetPathPrefix}/f490e.svg`;
const imgVector10 = `${assetPathPrefix}/8914b.svg`;
const imgVector14 = `${assetPathPrefix}/9a8e6.svg`;
const imgVector15 = `${assetPathPrefix}/3451f.svg`;
const imgVector20 = `${assetPathPrefix}/cd25b.svg`;
const imgRectangle45 = `${assetPathPrefix}/ec225.svg`;
const imgRectangle48 = `${assetPathPrefix}/46169.svg`;
const imgRectangle49 = `${assetPathPrefix}/38460.svg`;
const imgRectangle50 = `${assetPathPrefix}/a0708.svg`;
const imgEllipse16 = `${assetPathPrefix}/9382c.svg`;
const imgEllipse17 = `${assetPathPrefix}/51246.svg`;
const imgVector552 = `${assetPathPrefix}/9bd95.svg`;
const imgVector556 = `${assetPathPrefix}/4b5dc.svg`;
const imgGroup319 = `${assetPathPrefix}/6b846.svg`;
const imgGroup320 = `${assetPathPrefix}/d0eef.svg`;
const imgGroup321 = `${assetPathPrefix}/50d69.svg`;
const imgGroup868 = `${assetPathPrefix}/b1ebf.svg`;

interface FooterProps {
  className?: string;
  dataNodeId?: string;
  id?: string;
}

export default function Footer({ className = "", dataNodeId, id }: FooterProps) {
  const pathname = typeof window !== "undefined" ? window.location.pathname.replace(/\/+$/, "") || "/" : "/";

  const isCurrent = (href: string) => {
    if (href === "/") return pathname === "" || pathname === "/";
    return pathname === href;
  };

  return (
    <footer
      id={id}
      data-node-id={dataNodeId}
      className={`gvk-footer bg-[#20242b] mt-auto w-full pt-[40px] md:pt-[48px] pb-[116px] sm:pb-[156px] lg:pb-[48px] ${className}`}
    >
      <div className="gvk-container grid grid-cols-1 md:grid-cols-12 gap-y-[36px] gap-x-[24px] lg:gap-x-[36px] items-start text-[14px] text-white">
        {/* Brand Column */}
        <div className="md:col-span-5 lg:col-span-4 flex flex-col gap-[18px] items-start">
          <div
            className="block shrink-0 cursor-default select-none pointer-events-none"
            aria-label="GVK Resorts Logo"
          >
            <img
              src="https://ik.imagekit.io/shiva789/Resorts_website/assets/gvk-resorts-logo-white.png?updatedAt=1796280973635"
              alt="GVK Resorts"
              className="h-[46px] md:h-[54px] w-auto object-contain pointer-events-none select-none"
            />
          </div>

          <p className="font-['Lora:Regular'] font-normal leading-[24px] text-[14px] text-white/95 max-w-[300px] m-0">
            A private resort destination in Warangal, Telangana, made for families, friends, couples, and memorable group moments.
          </p>

          {/* Social Icons */}
          <div className="flex flex-wrap gap-[20px] items-center pt-[2px]">
            <a href="https://instagram.com" target="_blank" rel="noreferrer" className="relative shrink-0 size-[25px] hover:opacity-80 transition-opacity" aria-label="GVK Resorts on Instagram">
              <img alt="Instagram" className="block size-full" src={imgGroup319} />
            </a>
            <a href="https://facebook.com" target="_blank" rel="noreferrer" className="relative shrink-0 size-[25px] hover:opacity-80 transition-opacity" aria-label="GVK Resorts on Facebook">
              <img alt="Facebook" className="block size-full" src={imgGroup320} />
            </a>
            <a href="https://linkedin.com" target="_blank" rel="noreferrer" className="relative shrink-0 size-[25px] hover:opacity-80 transition-opacity" aria-label="GVK Resorts on LinkedIn">
              <img alt="LinkedIn" className="block size-full" src={imgGroup321} />
            </a>
            <a href="https://twitter.com" target="_blank" rel="noreferrer" className="relative shrink-0 size-[25px] hover:opacity-80 transition-opacity" aria-label="GVK Resorts on Twitter">
              <img alt="Twitter" className="block size-full" src={imgGroup868} />
            </a>
          </div>
        </div>

        {/* Navigation & Contact Columns */}
        <div className="md:col-span-7 lg:col-span-8 gvk-footer-links grid grid-cols-2 sm:grid-cols-3 gap-y-[28px] gap-x-[24px] lg:gap-x-[40px] items-start">
          {/* EXPLORE */}
          <div className="flex flex-col font-['Lora:Regular'] font-normal gap-[6px] items-start">
            <p className="font-['Lora:SemiBold'] font-semibold leading-[25px] uppercase tracking-wider text-white m-0">
              EXPLORE
            </p>
            <div className="flex flex-col gap-[2px]">
              <a className={`leading-[26px] block no-underline hover:underline cursor-pointer transition-colors ${isCurrent("/") ? "text-[#ffc881] font-medium" : "text-white hover:text-[#ffc881]"}`} href="/">Home</a>
              <a className={`leading-[26px] block no-underline hover:underline cursor-pointer transition-colors ${isCurrent("/resorts") ? "text-[#ffc881] font-medium" : "text-white hover:text-[#ffc881]"}`} href="/resorts">Resort</a>
              <a className={`leading-[26px] block no-underline hover:underline cursor-pointer transition-colors ${isCurrent("/experiences") ? "text-[#ffc881] font-medium" : "text-white hover:text-[#ffc881]"}`} href="/experiences">Experiences</a>
              <a className={`leading-[26px] block no-underline hover:underline cursor-pointer transition-colors ${isCurrent("/facilities") ? "text-[#ffc881] font-medium" : "text-white hover:text-[#ffc881]"}`} href="/facilities">Facilities</a>
              <a className={`leading-[26px] block no-underline hover:underline cursor-pointer transition-colors ${isCurrent("/gallery") ? "text-[#ffc881] font-medium" : "text-white hover:text-[#ffc881]"}`} href="/gallery">Gallery</a>
              <a className={`leading-[26px] block no-underline hover:underline cursor-pointer transition-colors ${isCurrent("/pricing") ? "text-[#ffc881] font-medium" : "text-white hover:text-[#ffc881]"}`} href="/pricing">Pricing</a>
            </div>
          </div>

          {/* BOOK & SUPPORT */}
          <div className="flex flex-col font-['Lora:Regular'] font-normal gap-[6px] items-start">
            <p className="font-['Lora:SemiBold'] font-semibold leading-[25px] uppercase tracking-wider text-white m-0">
              BOOK &amp; SUPPORT
            </p>
            <div className="flex flex-col gap-[2px]">
              <a href="/booking" className={`leading-[26px] block no-underline hover:underline cursor-pointer transition-colors ${isCurrent("/booking") ? "text-[#ffc881] font-medium" : "text-white hover:text-[#ffc881]"}`}>Book Now</a>
              <a href="/faqs-policies" className={`leading-[26px] block no-underline hover:underline cursor-pointer transition-colors ${isCurrent("/faqs-policies") ? "text-[#ffc881] font-medium" : "text-white hover:text-[#ffc881]"}`}>FAQ &amp; Policies</a>
              <a href="/contact" className={`leading-[26px] block no-underline hover:underline cursor-pointer transition-colors ${isCurrent("/contact") ? "text-[#ffc881] font-medium" : "text-white hover:text-[#ffc881]"}`}>Contact Us</a>
            </div>
          </div>

          {/* FIND US & CONTACT */}
          <div className="col-span-2 sm:col-span-1 flex flex-col gap-[16px] items-start">
            <div className="flex flex-col gap-[4px] items-start">
              <p className="font-['Lora:SemiBold'] font-semibold leading-[25px] uppercase tracking-wider text-white flex items-center gap-[6px] m-0">
                <MapPin className="size-[14px] text-[#ffc881] shrink-0" />
                FIND US
              </p>
              <div className="font-['Lora:Regular'] font-normal">
                <p className="leading-[24px] mb-0 text-white">
                  GVK Resorts
                  <br aria-hidden />
                  Warangal, Telangana, India
                </p>
                <a
                  className="inline-block leading-[26px] no-underline hover:underline text-[#ffc881] font-medium mt-[2px]"
                  href="https://www.google.com/maps/dir/?api=1&destination=Survey%20No.%2042%2F2%2C%20Warangal%20-%20Mulugu%20Road%2C%20Near%20Ghanpur%2C%20Warangal%2C%20Telangana%20506002%2C%20India"
                  target="_blank"
                  rel="noreferrer"
                >
                  GET DIRECTIONS →
                </a>
              </div>
            </div>

            <div className="flex flex-col font-['Lora:Regular'] font-normal gap-[4px] items-start w-full">
              <p className="font-['Lora:SemiBold'] font-semibold leading-[25px] uppercase tracking-wider text-white flex items-center gap-[6px] m-0">
                <Phone className="size-[14px] text-[#ffc881] shrink-0" />
                CONTACT
              </p>
              <div className="flex flex-col gap-[4px]">
                <span className="leading-[24px] text-white flex flex-wrap items-center gap-[6px]">
                  Phone:{" "}
                  <a href="tel:+916302848001" className="text-white hover:text-[#ffc881] no-underline hover:underline transition-colors whitespace-nowrap">
                    +91 63028 48001
                  </a>
                </span>
                <span className="leading-[24px] text-white flex flex-wrap items-center gap-[6px]">
                  <Mail className="size-[12px] text-[#ffc881] shrink-0" />
                  Email:{" "}
                  <a
                    className="cursor-pointer leading-[24px] underline text-white hover:text-[#ffc881] transition-colors break-all sm:break-normal"
                    href="mailto:myworkspacegvkdigital@gmail.com"
                  >
                    myworkspacegvkdigital@gmail.com
                  </a>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
