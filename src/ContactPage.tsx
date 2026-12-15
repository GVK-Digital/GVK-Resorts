import { useState, useEffect, type FormEvent, type ChangeEvent } from "react";
import Navbar from "./Navbar";
import Footer from "./Footer";
import { validatePhoneNumber, validateEmail } from "./utils/validation";
import { notifyAdminDataUpdated } from "./admin/api";
import { MapPin, Compass, User, Phone, Mail, MessageSquare, MessageCircle, Send } from "lucide-react";

const imgFrame254 = "https://ik.imagekit.io/shiva789/Resorts_website/assets/gallery-sunny-lawn.jpg?updatedAt=1796280973734";
const imgFrame223 = "https://ik.imagekit.io/shiva789/Resorts_website/assets/facility-bbq-kitchen.jpg?updatedAt=1796280973128";

export default function ContactPage() {
  const [formStatus, setFormStatus] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [enquiryType, setEnquiryType] = useState("General Enquiry");
  const [message, setMessage] = useState("");
  const [touched, setTouched] = useState({
    fullName: false,
    phone: false,
    email: false,
    message: false,
  });

  const phoneValidation = validatePhoneNumber(phone);
  const emailValidation = validateEmail(email);
  const isNameValid = fullName.trim().length >= 2;
  const isMessageValid = message.trim().length >= 5;
  const isFormValid = phoneValidation.isValid && emailValidation.isValid && isNameValid && isMessageValid;

  const showPhoneError = (touched.phone || phone.trim().length > 0) && !phoneValidation.isValid;
  const showPhoneSuccess = phoneValidation.isValid;

  const showEmailError = (touched.email || email.trim().length > 0) && !emailValidation.isValid;
  const showEmailSuccess = emailValidation.isValid;

  const handlePhoneChange = (e: ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/[^\d+\s-]/g, "");
    if (val.replace(/\D/g, "").length <= 12) {
      setPhone(val);
    }
  };

  const handleEmailChange = (e: ChangeEvent<HTMLInputElement>) => {
    setEmail(e.target.value.trim());
  };

  // Pre-warm API and MongoDB connection as soon as user lands on /contact
  useEffect(() => {
    void fetch("/api/health", { method: "GET", cache: "no-store" }).catch(() => {});
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isFormValid || isSubmitting) {
      setTouched({ fullName: true, phone: true, email: true, message: true });
      return;
    }

    const payload = {
      fullName: fullName.trim(),
      phone: phone.trim(),
      email: email.trim(),
      enquiryType,
      message: message.trim(),
    };

    setIsSubmitting(true);
    setSubmitError("");

    const defaultThankYou = "We've successfully received your enquiry. We'll get back to you shortly.";
    let shownEarly = false;

    const resetFormToSuccess = (msg?: string) => {
      setFormStatus(msg || defaultThankYou);
      setFullName("");
      setPhone("");
      setEmail("");
      setEnquiryType("General Enquiry");
      setMessage("");
      setTouched({ fullName: false, phone: false, email: false, message: false });
      setIsSubmitting(false);
    };

    const restoreFormOnError = (errMsg: string) => {
      setFormStatus("");
      setFullName(payload.fullName);
      setPhone(payload.phone);
      setEmail(payload.email);
      setEnquiryType(payload.enquiryType);
      setMessage(payload.message);
      setSubmitError(errMsg);
      setIsSubmitting(false);
    };

    const savePromise = (async () => {
      const res = await fetch("/api/contact", {
        method: "POST",
        keepalive: true,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, deferEmail: true }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.ok) {
        return {
          ok: false as const,
          error: data?.error || "Could not submit your enquiry right now. Please try again or call +91 63028 48001.",
        };
      }
      if (data?.enquiry?.enquiryRef) {
        void fetch("/api/contact/notify", {
          method: "POST",
          keepalive: true,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ enquiryRef: data.enquiry.enquiryRef }),
        }).catch(() => {});
      }
      notifyAdminDataUpdated("website-enquiry");
      return { ok: true as const, message: data?.message as string | undefined };
    })();

    const raceResult = await Promise.race([
      savePromise
        .then((result) => ({ done: true as const, result }))
        .catch(() => ({
          done: true as const,
          result: {
            ok: false as const,
            error: "Network or server error while saving your enquiry. Please try again or call +91 63028 48001.",
          },
        })),
      new Promise<{ done: false }>((resolve) => window.setTimeout(() => resolve({ done: false }), 200)),
    ]);

    if (raceResult.done) {
      if (!raceResult.result.ok) {
        restoreFormOnError(raceResult.result.error);
        return;
      }
      resetFormToSuccess(raceResult.result.message);
      return;
    }

    // If backend is warming up (>200ms), show Thank You immediately while save + email finish in background
    shownEarly = true;
    resetFormToSuccess(defaultThankYou);

    savePromise
      .then((result) => {
        if (!result.ok && shownEarly) {
          restoreFormOnError(result.error);
        }
      })
      .catch(() => {
        if (shownEarly) {
          restoreFormOnError(
            "Network or server error while saving your enquiry. Please try again or call +91 63028 48001."
          );
        }
      });
  }

  const contactChannels = [
    {
      nodeId: "538:3650",
      titleId: "538:3651",
      valueId: "538:3652",
      descId: "538:3653",
      ctaId: "538:3654",
      title: "CALL US",
      value: "+91 63028 48001",
      valueHref: "tel:+916302848001",
      description: "Speak with our team for booking assistance and resort enquiries.",
      ctaLabel: "CALL NOW →",
      ctaHref: "tel:+916302848001",
      external: false,
      valueUpper: true,
      icon: <Phone className="size-[20px] md:size-[22px]" strokeWidth={1.9} />,
    },
    {
      nodeId: "538:3655",
      titleId: "538:3656",
      valueId: "538:3657",
      descId: "538:3658",
      ctaId: "538:3659",
      title: "EMAIL US",
      value: "myworkspacegvkdigital@gmail.com",
      valueHref: "mailto:myworkspacegvkdigital@gmail.com",
      description: "Send us your questions and we'll help you with the details.",
      ctaLabel: "SEND EMAIL →",
      ctaHref: "mailto:myworkspacegvkdigital@gmail.com",
      external: false,
      valueUpper: false,
      icon: <Mail className="size-[20px] md:size-[22px]" strokeWidth={1.9} />,
    },
    {
      nodeId: "538:3660",
      titleId: "538:3661",
      valueId: "538:3662",
      descId: "538:3663",
      ctaId: "538:3664",
      title: "WHATSAPP",
      value: "+91 63028 48001",
      valueHref:
        "https://wa.me/916302848001?text=Hello%20GVK%20Resorts%2C%20I%20would%20like%20to%20enquire%20about%20booking",
      description: "Message us directly for quick questions, booking assistance, and enquiries.",
      ctaLabel: "CHAT ON WHATSAPP →",
      ctaHref:
        "https://wa.me/916302848001?text=Hello%20GVK%20Resorts%2C%20I%20would%20like%20to%20enquire%20about%20booking",
      external: true,
      valueUpper: true,
      icon: <MessageCircle className="size-[20px] md:size-[22px]" strokeWidth={1.9} />,
    },
  ];

  const contactCardsGrid = (
    <div className="w-full max-w-[1480px] mx-auto" data-node-id="538:3649">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-[14px] md:gap-[20px] lg:gap-[36px] xl:gap-[48px] items-stretch">
        {contactChannels.map((item) => (
          <div
            key={item.nodeId}
            className="bg-white border border-[#dfd5c3] md:border-2 md:border-[#7c510a] border-solid rounded-[8px] md:rounded-[3px] shadow-[0_2px_10px_rgba(32,36,43,0.04)] md:shadow-none flex flex-row md:flex-col items-start md:items-center justify-between gap-[14px] md:gap-[12px] p-[16px] md:px-[24px] lg:px-[32px] md:py-[24px] text-left md:text-center transition-colors hover:border-[#7c510a]"
            data-node-id={item.nodeId}
          >
            <div
              aria-hidden="true"
              className="w-[42px] h-[42px] md:w-[46px] md:h-[46px] rounded-full bg-[#faf5eb] border border-[#7c510a]/25 flex items-center justify-center text-[#7c510a] shrink-0 mt-[2px] md:mt-0"
            >
              {item.icon}
            </div>

            <div className="flex flex-1 min-w-0 flex-col gap-[4px] md:gap-[8px] items-start md:items-center w-full">
              <p
                className="font-['Lora:SemiBold'] font-semibold text-[16px] md:text-[24px] lg:text-[28px] text-[#20242b] uppercase m-0 leading-tight"
                data-node-id={item.titleId}
              >
                {item.title}
              </p>
              <a
                href={item.valueHref}
                target={item.external ? "_blank" : undefined}
                rel={item.external ? "noopener noreferrer" : undefined}
                className={`font-['Lora:Medium'] font-medium text-[13.5px] md:text-[14px] text-[#7c510a] hover:underline no-underline break-all ${
                  item.valueUpper ? "uppercase" : ""
                }`}
                data-node-id={item.valueId}
              >
                {item.value}
              </a>
              <p
                className="font-['Lora:Regular'] font-normal leading-[1.45] md:leading-[22px] text-[13px] md:text-[14px] text-[#4f5661] m-0"
                data-node-id={item.descId}
              >
                {item.description}
              </p>
              <a
                href={item.ctaHref}
                target={item.external ? "_blank" : undefined}
                rel={item.external ? "noopener noreferrer" : undefined}
                className="font-['Lora:Medium'] font-medium text-[12.5px] md:text-[14px] text-[#20242b] hover:text-[#7c510a] transition-colors uppercase no-underline pt-[4px] md:pt-[6px] md:mt-auto"
                data-node-id={item.ctaId}
              >
                {item.ctaLabel}
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="contact-page bg-[#f7f5ef] relative w-full flex flex-col" data-node-id="538:3515" data-name="CONTACT PAGE">
      <Navbar />

      {/* HERO WITH 3 CONTACT CARDS */}
      <header
        className="relative w-full min-h-[560px] sm:min-h-[640px] lg:min-h-[820px] flex flex-col gap-[24px] sm:gap-[28px] lg:gap-[36px] items-center justify-center lg:justify-end pt-[88px] sm:pt-[116px] lg:pt-[132px] pb-[56px] sm:pb-[48px] lg:pb-[64px] px-[var(--container-px)] overflow-hidden"
        data-node-id="538:3516"
      >
        <div aria-hidden className="absolute inset-0 pointer-events-none isolate">
          <img alt="" className="absolute inset-0 z-0 w-full h-full object-cover" src={imgFrame254} fetchPriority="high" loading="eager" />
          <div
            className="absolute inset-0 z-[1] bg-[rgba(0,0,0,0.7)]"
            style={{
              background:
                "linear-gradient(180deg, rgba(0, 0, 0, 0.76) 0%, rgba(0, 0, 0, 0.66) 50%, rgba(0, 0, 0, 0.76) 100%)",
              transform: "translateZ(0)",
            }}
          />
        </div>

        <div className="relative z-10 flex flex-col gap-[20px] sm:gap-[24px] lg:gap-[28px] items-center text-center text-white max-w-[780px] mx-auto" data-node-id="538:3644">
          <div className="flex flex-col gap-[8px] items-center w-full" data-node-id="538:3645">
            <p className="gvk-type-eyebrow text-white/95 gvk-hero-anim-subtitle m-0" data-node-id="538:3646">
              GET IN TOUCH
            </p>
            <h1 className="gvk-type-h1 text-white gvk-hero-anim-title m-0" data-node-id="538:3647">
              LET&apos;S PLAN YOUR VISIT
            </h1>
          </div>
          <p className="gvk-type-body-lg text-white/95 max-w-[680px] gvk-hero-anim-desc m-0" data-node-id="538:3648">
            Have a question about the resort, booking, availability, or your upcoming visit? Get in touch with the GVK Resorts team for the information you need.
          </p>
        </div>

        <div className="relative z-10 hidden lg:block w-full gvk-hero-anim-btn">
          {contactCardsGrid}
        </div>
      </header>

      <section className="lg:hidden gvk-container pt-[48px] pb-0">
        {contactCardsGrid}
      </section>

      {/* FIND US & MAP SECTION */}
      <section className="gvk-container gvk-section-py flex flex-col gap-[36px] lg:gap-[56px]" data-node-id="538:3665">
        <div className="flex flex-col gap-[16px] items-center text-center max-w-[760px] mx-auto" data-node-id="538:3666">
          <div className="flex flex-col gap-[10px] items-center w-full" data-node-id="538:3667">
            <p className="gvk-type-eyebrow text-[#7c510a] m-0" data-node-id="538:3668">
              FIND US
            </p>
            <h2 className="gvk-type-h2 font-['Playfair_Display:Medium','Playfair_Display',Georgia,serif] font-medium text-[#20242b] m-0" data-node-id="538:3669">
              GETTING TO GVK RESORTS
            </h2>
          </div>
          <p className="gvk-type-body-lg text-[#4f5661] m-0" data-node-id="538:3670">
            Located in Warangal, Telangana, GVK Resorts offers a convenient private destination for day outings, celebrations, and overnight stays.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-[28px] lg:gap-[40px] items-stretch w-full" data-node-id="538:3671">
          <div className="lg:col-span-4 h-full bg-white border border-[#d9dde3] border-solid flex flex-col justify-between gap-[24px] px-[20px] sm:px-[24px] py-[28px] rounded-[3px]" data-node-id="538:3672">
            <div className="flex flex-col gap-[20px]" data-node-id="538:3673">
              <div className="flex flex-col gap-[8px]" data-node-id="538:3675">
                <p className="font-['Lora:SemiBold'] font-semibold text-[18px] text-[#7c510a] uppercase flex items-center gap-[8px] m-0" data-node-id="538:3676">
                  <MapPin className="size-[18px] text-[#7c510a] shrink-0" />
                  <span>Location Details</span>
                </p>
                <div className="font-['Lora:Regular'] font-normal text-[14px] leading-[26px] text-[#4f5661] flex flex-col gap-[2px]" data-node-id="538:3677">
                  <p className="m-0"><span className="font-['Lora:Medium'] font-medium text-[#20242b]">Property:</span> GVK Resorts</p>
                  <p className="m-0"><span className="font-['Lora:Medium'] font-medium text-[#20242b]">Survey Number:</span> 42/2</p>
                  <p className="m-0"><span className="font-['Lora:Medium'] font-medium text-[#20242b]">Road:</span> Warangal–Mulugu Road</p>
                  <p className="m-0"><span className="font-['Lora:Medium'] font-medium text-[#20242b]">Locality:</span> Near Ghanpur</p>
                  <p className="m-0"><span className="font-['Lora:Medium'] font-medium text-[#20242b]">City:</span> Warangal</p>
                  <p className="m-0"><span className="font-['Lora:Medium'] font-medium text-[#20242b]">State:</span> Telangana</p>
                  <p className="m-0"><span className="font-['Lora:Medium'] font-medium text-[#20242b]">PIN Code:</span> 506002</p>
                  <p className="m-0"><span className="font-['Lora:Medium'] font-medium text-[#20242b]">Country:</span> India</p>
                </div>
              </div>

              <div className="flex flex-col gap-[8px]" data-node-id="538:3679">
                <p className="font-['Lora:SemiBold'] font-semibold text-[18px] text-[#7c510a] uppercase flex items-center gap-[8px] m-0" data-node-id="538:3680">
                  <Compass className="size-[18px] text-[#7c510a] shrink-0" />
                  <span>LANDMARK</span>
                </p>
                <div className="font-['Lora:Regular'] font-normal leading-[25px] text-[14px] text-[#4f5661]" data-node-id="538:3681">
                  <p className="m-0">Near Ghanpur Lake,</p>
                  <p className="m-0">Warangal, Telangana, India.</p>
                </div>
              </div>
            </div>

            <a
              href="https://www.google.com/maps/dir/?api=1&destination=Survey%20No.%2042%2F2%2C%20Warangal%20-%20Mulugu%20Road%2C%20Near%20Ghanpur%2C%20Warangal%2C%20Telangana%20506002%2C%20India"
              target="_blank"
              rel="noreferrer"
              className="bg-[#20242b] hover:bg-[#7c510a] flex items-center justify-center sm:justify-start sm:w-fit px-[20px] rounded-[2px] no-underline gvk-button-52 transition-colors"
              data-node-id="538:3682"
              aria-label="Get directions to GVK Resorts"
            >
              <span className="font-['Lora:Medium'] font-medium text-[14px] text-white whitespace-nowrap" data-node-id="538:3683">
                GET DIRECTIONS →
              </span>
            </a>
          </div>

          <div className="lg:col-span-8 h-full border border-[#d9dde3] border-solid min-h-[320px] sm:min-h-[420px] lg:min-h-[500px] relative rounded-[6px] overflow-hidden w-full flex" data-node-id="538:3684">
            <iframe
              title="Google Map showing GVK Resorts"
              className="w-full h-full min-h-[320px] sm:min-h-[420px] lg:min-h-[500px] flex-1 border-0 rounded-[6px]"
              src="https://maps.google.com/maps?q=Survey+No.+42%2F2%2C+Warangal+-+Mulugu+Road%2C+Near+Ghanpur%2C+Warangal%2C+Telangana+506002%2C+India&z=15&output=embed"
              loading="lazy"
              allowFullScreen
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </section>

      {/* SEND MESSAGE FORM SECTION */}
      <section className="gvk-container gvk-section-py">
        <form
          id="send-message"
          onSubmit={handleSubmit}
          className="contact-form bg-white border border-[#d9dde3] rounded-[8px] p-[20px] sm:p-[36px] lg:p-[48px] shadow-md flex flex-col gap-[28px] lg:gap-[32px] items-start w-full"
          data-node-id="538:3685"
        >
          <div className="flex flex-col gap-[12px] items-start w-full" data-node-id="538:3686">
            <div className="flex flex-col gap-[6px] items-start w-full" data-node-id="538:3687">
              <p className="gvk-type-eyebrow text-[#7c510a] text-left m-0" data-node-id="538:3688">
                SEND US A MESSAGE
              </p>
              <h2 className="gvk-type-h2 font-['Playfair_Display:Medium','Playfair_Display',Georgia,serif] font-medium text-[#20242b] m-0" data-node-id="538:3689">
                HAVE A QUESTION? WE&apos;RE HERE TO HELP
              </h2>
            </div>
            <p className="gvk-type-body-lg text-[#4f5661] m-0 max-w-[65ch]" data-node-id="538:3690">
              Send us your enquiry and our team will get back to you with the information you need.
            </p>
          </div>

          <div className="flex flex-col gap-[20px] items-start w-full" data-node-id="538:3691">
            <p className="font-['Lora:SemiBold'] font-semibold text-[17px] sm:text-[18px] text-[#7c510a] uppercase m-0" data-node-id="538:3692">
              ENTER YOUR DETAILS
            </p>

            <div className="flex flex-col gap-[16px] items-start w-full" data-node-id="538:3693">
              {/* Full Name */}
              <div className="flex flex-col gap-[7px] items-start w-full" data-node-id="538:3694">
                <label htmlFor="contact-fullName" className="font-['Lora:Regular'] font-normal leading-[24px] text-[14px] text-[#20242b]" data-node-id="538:3695">
                  Full Name <span className="text-[#dc2626]">*</span>
                </label>
                <div
                  className={`bg-[#faf9f5] border border-solid flex items-center px-[14px] py-[13px] rounded-[4px] w-full max-w-[640px] transition-colors ${
                    touched.fullName && !isNameValid
                      ? "border-[#dc2626] ring-1 ring-[#dc2626]"
                      : touched.fullName && isNameValid
                        ? "border-[#16a34a]"
                        : "border-[#d9dde3] focus-within:border-[#7c510a]"
                  }`}
                  data-node-id="538:3696"
                >
                  <User className="size-4 text-[#8a919d] shrink-0 mr-3" />
                  <input
                    id="contact-fullName"
                    name="fullName"
                    type="text"
                    required
                    maxLength={100}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    onBlur={() => setTouched((prev) => ({ ...prev, fullName: true }))}
                    aria-label="fullName"
                    placeholder="Enter your full name:"
                    className="w-full border-0 bg-transparent p-0 text-[16px] leading-[25px] text-[#4f5661] outline-none placeholder:text-[#8a919d]"
                    data-node-id="538:3697"
                  />
                </div>
                {touched.fullName && !isNameValid && (
                  <p className="text-[#dc2626] text-[12px] font-['Lora:Regular'] m-0">Please enter your full name (at least 2 letters).</p>
                )}
              </div>

              {/* Phone Number */}
              <div className="flex flex-col gap-[7px] items-start w-full" data-node-id="538:3698">
                <label htmlFor="contact-phone" className="font-['Lora:Regular'] font-normal leading-[24px] text-[14px] text-[#20242b]" data-node-id="538:3699">
                  Phone Number <span className="text-[#dc2626]">*</span>
                </label>
                <div
                  className={`bg-[#faf9f5] border border-solid flex items-center px-[14px] py-[13px] rounded-[4px] w-full max-w-[640px] transition-colors ${
                    showPhoneError
                      ? "border-[#dc2626] ring-1 ring-[#dc2626]"
                      : showPhoneSuccess
                        ? "border-[#16a34a]"
                        : "border-[#d9dde3] focus-within:border-[#7c510a]"
                  }`}
                  data-node-id="538:3700"
                >
                  <Phone className="size-4 text-[#8a919d] shrink-0 mr-3" />
                  <input
                    id="contact-phone"
                    name="phone"
                    type="tel"
                    required
                    maxLength={17}
                    value={phone}
                    onChange={handlePhoneChange}
                    onBlur={() => setTouched((prev) => ({ ...prev, phone: true }))}
                    aria-label="phone"
                    placeholder="+91 XXXXXXXXXX or 10-digit number"
                    className="w-full border-0 bg-transparent p-0 text-[16px] leading-[25px] text-[#4f5661] outline-none placeholder:text-[#8a919d]"
                    data-node-id="538:3701"
                  />
                </div>
                {showPhoneError && (
                  <p className="text-[#dc2626] text-[12px] font-['Lora:Regular'] m-0">{phoneValidation.error}</p>
                )}
              </div>

              {/* Email Address */}
              <div className="flex flex-col gap-[7px] items-start w-full" data-node-id="538:3702">
                <label htmlFor="contact-email" className="font-['Lora:Regular'] font-normal leading-[24px] text-[14px] text-[#20242b]" data-node-id="538:3703">
                  Email Address <span className="text-[#dc2626]">*</span>
                </label>
                <div
                  className={`bg-[#faf9f5] border border-solid flex items-center px-[14px] py-[13px] rounded-[4px] w-full max-w-[640px] transition-colors ${
                    showEmailError
                      ? "border-[#dc2626] ring-1 ring-[#dc2626]"
                      : showEmailSuccess
                        ? "border-[#16a34a]"
                        : "border-[#d9dde3] focus-within:border-[#7c510a]"
                  }`}
                  data-node-id="538:3704"
                >
                  <Mail className="size-4 text-[#8a919d] shrink-0 mr-3" />
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    required
                    maxLength={100}
                    value={email}
                    onChange={handleEmailChange}
                    onBlur={() => setTouched((prev) => ({ ...prev, email: true }))}
                    aria-label="email"
                    placeholder="Enter your email address (name@domain.com):"
                    className="w-full border-0 bg-transparent p-0 text-[16px] leading-[25px] text-[#4f5661] outline-none placeholder:text-[#8a919d]"
                    data-node-id="538:3705"
                  />
                </div>
                {showEmailError && (
                  <p className="text-[#dc2626] text-[12px] font-['Lora:Regular'] m-0">{emailValidation.error}</p>
                )}
              </div>

              {/* Enquiry Type */}
              <div className="flex flex-col gap-[7px] items-start w-full">
                <label htmlFor="contact-enquiryType" className="font-['Lora:Regular'] font-normal leading-[24px] text-[14px] text-[#20242b]">
                  Enquiry Type
                </label>
                <div className="bg-[#faf9f5] border border-solid border-[#d9dde3] focus-within:border-[#7c510a] flex items-center px-[14px] py-[13px] rounded-[4px] w-full max-w-[640px] transition-colors">
                  <select
                    id="contact-enquiryType"
                    name="enquiryType"
                    value={enquiryType}
                    onChange={(e) => setEnquiryType(e.target.value)}
                    aria-label="Enquiry Type"
                    className="w-full border-0 bg-transparent p-0 text-[16px] leading-[25px] text-[#4f5661] outline-none cursor-pointer"
                  >
                    <option value="General Enquiry">General Enquiry</option>
                    <option value="Resort Information">Resort Information</option>
                    <option value="Booking Assistance">Booking Assistance</option>
                    <option value="Availability Question">Availability Question</option>
                    <option value="Group Enquiry">Group Enquiry</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              {/* Your Message */}
              <div className="flex flex-col gap-[7px] items-start w-full" data-node-id="538:3706">
                <label htmlFor="contact-message" className="font-['Lora:Regular'] font-normal leading-[24px] text-[14px] text-[#20242b]" data-node-id="538:3707">
                  Your Message <span className="text-[#dc2626]">*</span>
                </label>
                <div
                  className={`bg-[#faf9f5] border border-solid flex h-[137px] items-start p-[14px] rounded-[4px] w-full transition-colors ${
                    touched.message && !isMessageValid
                      ? "border-[#dc2626] ring-1 ring-[#dc2626]"
                      : touched.message && isMessageValid
                        ? "border-[#16a34a]"
                        : "border-[#d9dde3] focus-within:border-[#7c510a]"
                  }`}
                  data-node-id="538:3708"
                >
                  <MessageSquare className="size-4 text-[#8a919d] shrink-0 mr-3 mt-1" />
                  <textarea
                    id="contact-message"
                    name="message"
                    required
                    maxLength={1000}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    onBlur={() => setTouched((prev) => ({ ...prev, message: true }))}
                    aria-label="Your Message"
                    placeholder="Tell us how we can help..."
                    className="h-full w-full resize-none border-0 bg-transparent p-0 text-[16px] leading-[25px] text-[#4f5661] outline-none placeholder:text-[#8a919d]"
                    data-node-id="538:3709"
                  />
                </div>
                {touched.message && !isMessageValid && (
                  <p className="text-[#dc2626] text-[12px] font-['Lora:Regular'] m-0">Please enter your message (at least 5 characters).</p>
                )}
              </div>

              {/* Submit Button */}
              <div className="flex flex-col items-start gap-[8px] mt-[8px] w-full">
                <button
                  type="submit"
                  disabled={!isFormValid || isSubmitting}
                  className={`flex items-center justify-center px-[32px] rounded-[4px] gvk-button-52 no-underline transition-all w-full sm:w-auto ${
                    isFormValid && !isSubmitting
                      ? "bg-[#20242b] hover:bg-[#7c510a] border border-[#20242b] hover:border-[#7c510a] cursor-pointer shadow-md hover:shadow-lg"
                      : "bg-[#9ca3af] border border-[#9ca3af] cursor-not-allowed opacity-60 shadow-none"
                  }`}
                  data-node-id="538:3710"
                >
                  <span className="font-['Lora:Medium'] font-medium text-[14px] text-white whitespace-nowrap uppercase tracking-[0.5px] flex items-center gap-[8px]" data-node-id="538:3711">
                    {isSubmitting ? "SENDING..." : "SEND ENQUIRY"}
                    {!isSubmitting && <Send className="size-4 shrink-0" />}
                  </span>
                </button>
                {submitError && (
                  <p className="text-[#dc2626] text-[13px] font-['Lora:Regular'] m-0" role="alert">
                    {submitError}
                  </p>
                )}
                {!isFormValid && (
                  <p className="text-[#6b7280] text-[12px] font-['Lora:Regular'] italic m-0">
                    * Please provide a valid full name, 10-digit phone number, email address, and message to submit.
                  </p>
                )}
              </div>
            </div>
          </div>
        </form>
      </section>

      {formStatus && (
        <div className="contact-confirmation-backdrop" onClick={() => setFormStatus("")}>
          <div
            className="contact-confirmation-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="contact-confirmation-title"
            aria-describedby="contact-confirmation-copy"
            onClick={(event) => event.stopPropagation()}
          >
            <button type="button" className="contact-confirmation-close" aria-label="Close confirmation" autoFocus onClick={() => setFormStatus("")}>
              ×
            </button>
            <div className="contact-confirmation-check" aria-hidden="true">
              ✓
            </div>
            <p className="contact-confirmation-eyebrow">ENQUIRY RECEIVED</p>
            <h2 id="contact-confirmation-title">Thank you for reaching out</h2>
            <p id="contact-confirmation-copy">{formStatus}</p>
            <button
              type="button"
              className="contact-confirmation-action gvk-button-52 w-full mt-6 py-[14px] text-[15px] bg-[#20242b] hover:bg-[#7c510a] text-white rounded-[4px] cursor-pointer transition-colors"
              onClick={() => setFormStatus("")}
            >
              GOT IT
            </button>
          </div>
        </div>
      )}

      {/* PRE-FOOTER CTA */}
      <section className="gvk-container gvk-section-py" data-node-id="538:3712">
        <div className="relative flex flex-col gap-[24px] sm:gap-[32px] min-h-[380px] sm:min-h-[480px] lg:min-h-[616px] items-center justify-center px-[24px] sm:px-[48px] lg:px-[64px] py-[48px] w-full overflow-hidden">
          <div aria-hidden className="absolute inset-0 pointer-events-none">
            <img alt="" className="w-full h-full object-cover" src={imgFrame223} loading="eager" decoding="async" />
            <div className="absolute bg-[rgba(0,0,0,0.7)] inset-0" />
          </div>

          <div className="relative z-10 flex flex-col gap-[12px] items-center justify-center text-center text-white max-w-[820px]" data-node-id="538:3713">
            <p className="gvk-type-eyebrow text-white/95 m-0" data-node-id="538:3715">
              READY TO BOOK?
            </p>
            <h2 className="gvk-type-h2 text-white m-0" data-node-id="538:3716">
              YOUR RESORT EXPERIENCE STARTS HERE
            </h2>
            <p className="gvk-type-body-lg text-white/95 m-0" data-node-id="538:3717">
              Choose your experience, select your date, and book the entire resort for your group.
            </p>
          </div>

          <a
            href="/booking"
            className="relative z-10 bg-white border border-solid border-white flex items-center justify-center px-[40px] sm:px-[64px] rounded-[4px] gvk-button-52 no-underline cursor-pointer shadow-md hover:shadow-lg transition-all group"
            data-node-id="538:3718"
          >
            <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#20242b] group-hover:text-[#7c510a] whitespace-nowrap transition-colors" data-node-id="538:3719">
              PLAN YOUR VISIT →
            </span>
          </a>
        </div>
      </section>

      <Footer dataNodeId="538:3721" />
    </div>
  );
}
