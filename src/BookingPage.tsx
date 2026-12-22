import React, { useState, useEffect, useMemo, useRef } from "react";
import Navbar from "./Navbar";
import Footer from "./Footer";
import QRCode from "qrcode";
import { validatePhoneNumber, validateEmail } from "./utils/validation";
import { downloadBookingReceiptPdf } from "./utils/receiptPdf";
import { notifyAdminDataUpdated } from "./admin/api";
import { Compass, Calendar, User, Phone, Mail, Users, Receipt, CheckCircle2, Check, MessageCircle, Download, Home, Plus, AlertCircle, RotateCcw, ArrowLeft, ShieldCheck } from "lucide-react";

// Bank IFSC and Branch lookup directory
const BANK_BRANCH_DATA: Record<string, { ifsc: string; branch: string; fullName: string; logoColor: string }> = {
  "HDFC Bank": { ifsc: "HDFC0000240", branch: "Banjara Hills, Hyderabad", fullName: "HDFC Bank Limited", logoColor: "#004c8f" },
  "State Bank of India": { ifsc: "SBIN0000847", branch: "Gunfoundry Main, Hyderabad", fullName: "State Bank of India", logoColor: "#280071" },
  "ICICI Bank": { ifsc: "ICIC0000048", branch: "Khairatabad, Hyderabad", fullName: "ICICI Bank Limited", logoColor: "#b02a30" },
  "Axis Bank": { ifsc: "UTIB0000008", branch: "Begumpet, Hyderabad", fullName: "Axis Bank Limited", logoColor: "#97144d" },
  "Kotak Mahindra Bank": { ifsc: "KKBK0000552", branch: "Somajiguda, Hyderabad", fullName: "Kotak Mahindra Bank Ltd", logoColor: "#ed1c24" },
  "Punjab National Bank": { ifsc: "PUNB0024700", branch: "Station Road, Hyderabad", fullName: "Punjab National Bank", logoColor: "#a20032" },
  "Bank of Baroda": { ifsc: "BARB0ABIDSR", branch: "Abids Branch, Hyderabad", fullName: "Bank of Baroda", logoColor: "#f26522" },
  "Canara Bank": { ifsc: "CNRB0000104", branch: "Secunderabad Main, Hyderabad", fullName: "Canara Bank", logoColor: "#0085ca" },
  "Union Bank of India": { ifsc: "UBIN0530018", branch: "Sultan Bazar, Hyderabad", fullName: "Union Bank of India", logoColor: "#e31837" },
  "IndusInd Bank": { ifsc: "INDB0000030", branch: "Raj Bhavan Road, Hyderabad", fullName: "IndusInd Bank Limited", logoColor: "#800000" },
  "Federal Bank": { ifsc: "FDRL0001150", branch: "Panjagutta Branch, Hyderabad", fullName: "The Federal Bank Ltd", logoColor: "#005596" },
  "IDFC First Bank": { ifsc: "IDFB0040101", branch: "Jubilee Hills, Hyderabad", fullName: "IDFC FIRST Bank Limited", logoColor: "#9d1d27" },
  "Yes Bank": { ifsc: "YESB0000058", branch: "Somajiguda Main, Hyderabad", fullName: "Yes Bank Limited", logoColor: "#005a9c" },
  "Bank of India": { ifsc: "BKID0005600", branch: "Nampally Station Road, Hyderabad", fullName: "Bank of India", logoColor: "#f58220" },
  "Central Bank of India": { ifsc: "CBIN0280806", branch: "Bank Street, Koti, Hyderabad", fullName: "Central Bank of India", logoColor: "#004c8f" },
  "Indian Overseas Bank": { ifsc: "IOBA0000142", branch: "Mahatma Gandhi Road, Secunderabad", fullName: "Indian Overseas Bank", logoColor: "#1b365d" }
};

// Standard Luhn Algorithm Checksum for Cards
function isValidLuhnCard(num: string): boolean {
  const digits = num.replace(/\D/g, "");
  if (digits.length < 13 || digits.length > 19) return false;
  let sum = 0;
  let shouldDouble = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let digit = parseInt(digits.charAt(i), 10);
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    shouldDouble = !shouldDouble;
  }
  return sum % 10 === 0;
}

const assetPathPrefix = "/assets";

// Shared Assets matching Figma design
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

// Footer Social Icons
const imgGroup319 = `${assetPathPrefix}/6b846.svg`;
const imgGroup320 = `${assetPathPrefix}/d0eef.svg`;
const imgGroup321 = `${assetPathPrefix}/50d69.svg`;
const imgGroup868 = `${assetPathPrefix}/b1ebf.svg`;

export interface ExperiencePlan {
  id: "day-outing" | "celebrations" | "overnight-stay";
  number: string;
  title: string;
  displayTitle: string;
  price: number;
  priceUnit: string;
  description: string;
  included: string[];
  idealFor: string;
  idealForLine1: string;
  idealForLine2: string;
  duration: string;
  capacity: string;
  maxGuests: number;
}

export const experiencesData: Record<string, ExperiencePlan> = {
  "day-outing": {
    id: "day-outing",
    number: "01",
    title: "DAY OUTING",
    displayTitle: "Day Outing",
    price: 15000,
    priceUnit: "DAY",
    description: "A refreshing private resort experience for a full day with family, friends, or your group.",
    included: [
      "Private resort access for the day",
      "Swimming pool",
      "Water slide & pool recreation",
      "Indoor games & recreation",
      "Outdoor leisure spaces",
      "Event lawn & stage",
      "Dining & hall spaces",
      "Kids' recreation space",
      "Outdoor seating & gathering areas"
    ],
    idealFor: "Families • Friends • Groups",
    idealForLine1: "Families • Friends •",
    idealForLine2: "Groups",
    duration: "Full Day",
    capacity: "Up to 15 Guests",
    maxGuests: 15
  },
  "celebrations": {
    id: "celebrations",
    number: "02",
    title: "BIRTHDAYS & CELEBRATIONS",
    displayTitle: "Birthdays & Celebrations",
    price: 50000,
    priceUnit: "EVENT",
    description: "Bring your family and friends together for a memorable celebration in a private resort setting.",
    included: [
      "Entire private resort setting for your special occasion",
      "Spacious outdoor lawn as the main gathering area",
      "Dedicated stage for cake cutting, performances & moments",
      "Sound system for music, entertainment & celebration",
      "Comfortable spaces for guests to gather & interact",
      "Swimming pool and available water recreation",
      "Indoor games and recreational activities",
      "Dining and hall spaces to prepare, serve & enjoy meals"
    ],
    idealFor: "Birthdays • Events • Anniversaries",
    idealForLine1: "Birthdays • Events •",
    idealForLine2: "Anniversaries",
    duration: "24 Hours",
    capacity: "Up to 100 Guests",
    maxGuests: 100
  },
  "overnight-stay": {
    id: "overnight-stay",
    number: "03",
    title: "OVERNIGHT STAY",
    displayTitle: "Overnight Stay",
    price: 22000,
    priceUnit: "DAY",
    description: "Make the resort your private stay for the night and enjoy more time together without rushing your day.",
    included: [
      "Entire private resort setting throughout overnight stay",
      "Six bedrooms with comfortable accommodation",
      "Private pool for swimming & relaxation",
      "Water slide and available pool recreation",
      "Indoor games & recreational activities together",
      "Kids' recreation space for children to play",
      "BBQ setup available for relaxed outdoor gatherings",
      "Music setup during your evening stay",
      "Dining and hall spaces to prepare, serve & share meals"
    ],
    idealFor: "Families • Friends • Reunions",
    idealForLine1: "Families • Friends •",
    idealForLine2: "Reunions",
    duration: "24 Hours",
    capacity: "Up to 25 Guests",
    maxGuests: 25
  }
};

export default function BookingPage() {
  // Resolve experience selection from URL query parameters or hash
  const resolveExpFromUrl = () => {
    if (typeof window === "undefined") return "day-outing";
    const params = new URLSearchParams(window.location.search);
    const raw = (
      params.get("experience") ||
      params.get("exp") ||
      params.get("type") ||
      params.get("plan") ||
      params.get("package") ||
      window.location.hash.replace(/^#/, "") ||
      ""
    ).toLowerCase().trim();

    if (
      raw.includes("celebrat") ||
      raw.includes("birthday") ||
      raw.includes("event")
    ) {
      return "celebrations";
    }
    if (
      raw.includes("overnight") ||
      raw.includes("stay") ||
      raw.includes("night")
    ) {
      return "overnight-stay";
    }
    return "day-outing";
  };

  const initialExp = useMemo(() => resolveExpFromUrl(), []);
  const [selectedExpKey, setSelectedExpKey] = useState<string>(initialExp);

  useEffect(() => {
    const handleUrlChange = () => {
      const expKey = resolveExpFromUrl();
      setSelectedExpKey(expKey);
    };

    handleUrlChange();
    window.addEventListener("popstate", handleUrlChange);
    window.addEventListener("hashchange", handleUrlChange);
    window.addEventListener("gvk-routechange", handleUrlChange);
    return () => {
      window.removeEventListener("popstate", handleUrlChange);
      window.removeEventListener("hashchange", handleUrlChange);
      window.removeEventListener("gvk-routechange", handleUrlChange);
    };
  }, []);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState("");
  const [calendarOpen, setCalendarOpen] = useState(false);
  const dateContainerRef = useRef<HTMLDivElement>(null);

  // Live backend availability state (single source of truth from MongoDB + Asia/Kolkata IST)
  const [monthAvailabilityMap, setMonthAvailabilityMap] = useState<
    Record<string, { available: boolean; state: string; reason?: string }>
  >({});
  const monthAvailabilityMapRef = useRef<
    Record<string, { available: boolean; state: string; reason?: string }>
  >({});
  monthAvailabilityMapRef.current = monthAvailabilityMap;
  const lastVerifiedAvailRef = useRef<{ key: string; available: boolean; at: number } | null>(null);
  const monthLastLoadedAtRef = useRef<Record<string, number>>({});
  const inFlightDateCheckRef = useRef<{
    key: string;
    promise: Promise<{
      ok: boolean;
      available: boolean;
      unavailableDates: Array<{ date: string; reason: string }>;
    }>;
  } | null>(null);
  const selectedSelectionRef = useRef({ selectedDate: "", daysCount: 1 });
  const [liveDateAvailable, setLiveDateAvailable] = useState<boolean | null>(null);
  const [isCheckingAvailability, setIsCheckingAvailability] = useState<boolean>(false);
  const isCheckingAvailRef = useRef(false);
  isCheckingAvailRef.current = isCheckingAvailability;
  const [unavailableDatesList, setUnavailableDatesList] = useState<Array<{ date: string; reason: string }>>([]);

  // Calendar navigation state (year & month index 0-11)
  const [calendarView, setCalendarView] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });

  // Sync calendar view month with selectedDate whenever it updates
  useEffect(() => {
    if (selectedDate) {
      const parts = selectedDate.split("-");
      if (parts.length === 3) {
        setCalendarView({
          year: parseInt(parts[0], 10),
          month: parseInt(parts[1], 10) - 1,
        });
      }
    }
  }, [selectedDate]);

  // Close calendar dropdown when clicking outside
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (dateContainerRef.current && !dateContainerRef.current.contains(e.target as Node)) {
        setCalendarOpen(false);
      }
    };
    if (calendarOpen) {
      document.addEventListener("mousedown", handleOutsideClick);
    }
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, [calendarOpen]);

  // Number of days planning for resort (default 1)
  const [daysCount, setDaysCount] = useState<number>(1);
  const [isRangeStartSet, setIsRangeStartSet] = useState<boolean>(false);
  selectedSelectionRef.current = { selectedDate, daysCount };

  // Format date display as dd-mm-yyyy matching user's requested format
  const displayDateFormatted = useMemo(() => {
    if (!selectedDate) return "";
    const parts = selectedDate.split("-");
    if (parts.length === 3) {
      return `${parts[2]}-${parts[1]}-${parts[0]}`;
    }
    return selectedDate;
  }, [selectedDate]);

  // Compute end date key based on start date and daysCount
  const endDateKey = useMemo(() => {
    if (!selectedDate || daysCount <= 1) return selectedDate;
    const parts = selectedDate.split("-");
    if (parts.length !== 3) return selectedDate;
    const d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]) + daysCount - 1);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }, [selectedDate, daysCount]);

  const displayEndDateFormatted = useMemo(() => {
    if (!endDateKey) return "";
    const parts = endDateKey.split("-");
    if (parts.length === 3) {
      return `${parts[2]}-${parts[1]}-${parts[0]}`;
    }
    return endDateKey;
  }, [endDateKey]);

  // Format date range nicely (e.g. "18 October 2026" or "18 October 2026 – 20 October 2026")
  const formattedDateRange = useMemo(() => {
    if (!selectedDate) return "";
    try {
      const parts = selectedDate.split("-");
      if (parts.length === 3) {
        const d1 = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
        const f1 = d1.toLocaleDateString("en-US", { day: "numeric", month: "long", year: "numeric" });
        if (daysCount <= 1) return f1;
        const d2 = new Date(d1);
        d2.setDate(d2.getDate() + daysCount - 1);
        const f2 = d2.toLocaleDateString("en-US", { day: "numeric", month: "long", year: "numeric" });
        return `${f1} – ${f2}`;
      }
      return selectedDate;
    } catch {
      return selectedDate;
    }
  }, [selectedDate, daysCount]);

  const formattedDate = formattedDateRange;

  const currentYear = useMemo(() => new Date().getFullYear(), []);
  const currentMonth = useMemo(() => new Date().getMonth(), []);
  const availableYears = useMemo(() => {
    const yr = new Date().getFullYear();
    const list = [];
    for (let y = yr; y <= yr + 6; y++) {
      list.push(y);
    }
    return list;
  }, []);

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];
  const dayLabels = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

  // Compute days for calendar month grid with range selection highlight
  const calendarDays = useMemo(() => {
    const { year, month } = calendarView;
    const firstDayIndex = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();
    const prevMonthTotalDays = new Date(year, month, 0).getDate();

    const days = [];

    // Previous month padding
    for (let i = firstDayIndex - 1; i >= 0; i--) {
      days.push({
        dayNumber: prevMonthTotalDays - i,
        isCurrentMonth: false,
        dateKey: "",
        isPast: true,
        isToday: false,
        isSelected: false,
        isStart: false,
        isEnd: false,
        inRange: false,
      });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Current month days
    for (let d = 1; d <= totalDays; d++) {
      const dateObj = new Date(year, month, d);
      dateObj.setHours(0, 0, 0, 0);
      const isPast = dateObj < today;
      const dateKey = `${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
      const isStart = selectedDate === dateKey;
      const isEnd = endDateKey === dateKey;
      const inRange = Boolean(selectedDate && endDateKey && dateKey >= selectedDate && dateKey <= endDateKey);
      const serverDay = monthAvailabilityMap[dateKey];
      const isUnavailable = Boolean(serverDay && !serverDay.available && !isPast);

      days.push({
        dayNumber: d,
        isCurrentMonth: true,
        dateKey,
        isPast,
        isUnavailable,
        unavailableState: serverDay?.state || "",
        isToday: dateObj.getTime() === today.getTime(),
        isSelected: isStart || isEnd,
        isStart,
        isEnd,
        inRange,
      });
    }

    return days;
  }, [calendarView, selectedDate, endDateKey, monthAvailabilityMap]);

  const handlePrevMonth = () => {
    setCalendarView((prev) => {
      if (prev.year === currentYear && prev.month <= currentMonth) {
        return prev;
      }
      if (prev.month === 0) {
        return { year: prev.year - 1, month: 11 };
      }
      return { year: prev.year, month: prev.month - 1 };
    });
  };

  const handleNextMonth = () => {
    setCalendarView((prev) => {
      if (prev.month === 11) {
        return { year: prev.year + 1, month: 0 };
      }
      return { year: prev.year, month: prev.month + 1 };
    });
  };

  const handleSelectDay = (dateKey: string) => {
    setForceUnavailable(false);
    setFormError("");

    if (!selectedDate || !isRangeStartSet) {
      // First click: sets start date
      setSelectedDate(dateKey);
      setIsRangeStartSet(true);
    } else {
      // Second click: sets end date if after start date
      if (dateKey > selectedDate) {
        const parts1 = selectedDate.split("-");
        const parts2 = dateKey.split("-");
        const d1 = new Date(Number(parts1[0]), Number(parts1[1]) - 1, Number(parts1[2]));
        const d2 = new Date(Number(parts2[0]), Number(parts2[1]) - 1, Number(parts2[2]));
        const diffDays = Math.round((d2.getTime() - d1.getTime()) / (1000 * 60 * 60 * 24)) + 1;
        setDaysCount(diffDays);
        setIsRangeStartSet(false);
      } else if (dateKey === selectedDate) {
        setDaysCount(1);
        setIsRangeStartSet(false);
      } else {
        // Earlier date clicked -> reset start date
        setSelectedDate(dateKey);
        setIsRangeStartSet(true);
      }
    }
  };

  const handleSetDays = (num: number) => {
    setDaysCount(num);
    setIsRangeStartSet(false);
    if (!selectedDate) {
      const now = new Date();
      setSelectedDate(`${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`);
    }
  };
  const [forceUnavailable, setForceUnavailable] = useState(false);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [nameTouched, setNameTouched] = useState(false);
  const [phoneTouched, setPhoneTouched] = useState(false);
  const [emailTouched, setEmailTouched] = useState(false);
  const [guestCount, setGuestCount] = useState<number>(10);
  const [guestInputStr, setGuestInputStr] = useState<string>("10");
  const guestInputRef = useRef<HTMLInputElement>(null);

  // Sync string state if guestCount changes from stepper, experience change, or external reset
  useEffect(() => {
    setGuestInputStr(String(guestCount));
  }, [guestCount]);
  const [formError, setFormError] = useState("");
  const [bookingStep, setBookingStep] = useState<1 | 2 | 3 | 4 | 5 | 6 | 7>(1); // 1 = Plan, 2 = Review, 3 = Payment Option, 4 = Select Payment Method, 5 = Payment Gateway, 6 = Confirmation, 7 = Payment Failed

  // Guarantee completely unrestricted, free vertical scrolling whenever booking steps change
  useEffect(() => {
    document.body.style.overflow = "";
    document.documentElement.style.overflow = "";
    document.body.classList.remove("gvk-drawer-open");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [bookingStep]);

  // Payment states for Step 3, Step 4 & Step 5
  const [paymentOption, setPaymentOption] = useState<"full" | "advance">("full");
  const [paymentMethod, setPaymentMethod] = useState<"upi" | "card" | "netbanking" | "razorpay">("upi");
  
  // Card Payment States
  const [cardNumber, setCardNumber] = useState("");
  const [cardName, setCardName] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [saveCard, setSaveCard] = useState(false);
  const [cardStage, setCardStage] = useState<"details" | "otp">("details");
  const [cardError, setCardError] = useState("");
  const [cardOtp, setCardOtp] = useState<string[]>(["", "", "", "", "", ""]);
  const [cardOtpError, setCardOtpError] = useState("");
  const [isVerifyingCardOtp, setIsVerifyingCardOtp] = useState(false);
  const [expectedCardOtp, setExpectedCardOtp] = useState<string>("584920");

  // UPI Payment States
  const [selectedUpiApp, setSelectedUpiApp] = useState<"phonepe" | "gpay" | "paytm" | null>(null);
  const [isUpiWaitingModalOpen, setIsUpiWaitingModalOpen] = useState(false);
  const [upiTimerSeconds, setUpiTimerSeconds] = useState(299);
  const [upiCopied, setUpiCopied] = useState(false);
  const [isProcessingUpi, setIsProcessingUpi] = useState(false);
  const [upiQrDataUrl, setUpiQrDataUrl] = useState<string>("");

  // Net Banking States
  const [selectedBank, setSelectedBank] = useState<string>("HDFC Bank");
  const [otherBankSelected, setOtherBankSelected] = useState<string>("");
  const [netBankingStage, setNetBankingStage] = useState<"select-bank" | "account-details" | "bank-otp">("select-bank");
  const [netBankingCustomerId, setNetBankingCustomerId] = useState("GVK-USER-94821");
  const [netBankingPassword, setNetBankingPassword] = useState("Pass@2026");
  const [showNetBankingPassword, setShowNetBankingPassword] = useState(false);
  const [netBankingAccountNumber, setNetBankingAccountNumber] = useState("50100482918294");
  const [netBankingAccountType, setNetBankingAccountType] = useState<"savings" | "current">("savings");
  const [netBankingDetailsError, setNetBankingDetailsError] = useState("");
  const [netBankingOtp, setNetBankingOtp] = useState<string[]>(["", "", "", "", "", ""]);
  const [netBankingOtpError, setNetBankingOtpError] = useState("");
  const [isVerifyingNetBankingOtp, setIsVerifyingNetBankingOtp] = useState(false);
  const [expectedNetBankingOtp, setExpectedNetBankingOtp] = useState<string>("739104");

  // Shared OTP Resend Timer
  const [otpResendSeconds, setOtpResendSeconds] = useState(30);

  // Confirmed booking details
  const [confirmedBookingRef, setConfirmedBookingRef] = useState<string>("");
  const [confirmedTxnId, setConfirmedTxnId] = useState<string>("");
  const [confirmedBookingData, setConfirmedBookingData] = useState<any>(null);
  const [bookingWhatsAppUrl, setBookingWhatsAppUrl] = useState<string>("");
  const [availabilityRefreshKey, setAvailabilityRefreshKey] = useState(0);
  const calendarMonthKeyRef = useRef<string>("");
  const lastAvailabilityStampRef = useRef<{ monthKey: string; stamp: string } | null>(null);
  const handledRangeRefreshKeyRef = useRef<number>(0);

  // Live Payment Gateway Integration States
  const [activeOrderId, setActiveOrderId] = useState<string>("");
  const activeOrderKeyRef = useRef<string>("");
  const razorpayOrderKeyRef = useRef<string>("");
  const inFlightOrderRef = useRef<{ key: string; promise: Promise<string | null> } | null>(null);
  const [isOrderCreating, setIsOrderCreating] = useState(false);
  const [isCompletingBooking, setIsCompletingBooking] = useState(false);
  const isCompletingBookingRef = useRef(false);
  const [isRazorpayLoading, setIsRazorpayLoading] = useState(false);
  const [razorpayNotice, setRazorpayNotice] = useState("");
  const [paymentFailureInfo, setPaymentFailureInfo] = useState<{
    reason: string;
    code: string;
    paymentId?: string;
    orderId?: string;
    amount: number;
  } | null>(null);
  const [gatewayConfig, setGatewayConfig] = useState<{
    keyId: string;
    merchantName: string;
    upiVpa: string;
    currency: string;
    isLive: boolean;
    isConfigured: boolean;
  } | null>(null);

  // Bookings list inspection modal
  const [showAllBookingsModal, setShowAllBookingsModal] = useState(false);
  const [allBookingsList, setAllBookingsList] = useState<any[]>([]);
  const [isLoadingBookings, setIsLoadingBookings] = useState(false);

  // Load Payment Gateway Config from server
  useEffect(() => {
    fetch("/api/payment/config")
      .then((res) => res.json())
      .then((data) => {
        if (data.ok) {
          setGatewayConfig(data);
        }
      })
      .catch((err) => console.warn("Notice: Payment config load:", err));
  }, []);

  // Hydrate booking state when Razorpay redirects back to /booking?payment_status=...
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const paymentStatusParam = params.get("payment_status");
    if (!paymentStatusParam) return;

    const orderIdParam = params.get("orderId") || "";
    const bookingRefParam = params.get("bookingRef") || "";
    const paymentIdParam = params.get("paymentId") || "";
    const codeParam = params.get("code") || "PAYMENT_FAILED";
    const reasonParam =
      params.get("reason") ||
      "Your Razorpay payment could not be completed. Please try again.";

    // Clean URL query params cleanly while keeping /booking path
    window.history.replaceState({}, "", "/booking");

    const restoreFromDetails = (details: any) => {
      if (!details || typeof details !== "object") return;
      if (details.experienceId && experiencesData[details.experienceId]) {
        setSelectedExpKey(details.experienceId);
      }
      if (details.date) setSelectedDate(String(details.date));
      if (details.daysCount) setDaysCount(Math.max(1, Number(details.daysCount) || 1));
      if (details.guestCount) setGuestCount(Math.max(1, Number(details.guestCount) || 10));
      if (details.fullName || details.guestName) {
        setFullName(String(details.fullName || details.guestName));
      }
      if (details.phone) setPhone(String(details.phone));
      if (details.email) setEmail(String(details.email));
      if (details.paymentOption === "advance" || details.paymentOption === "full") {
        setPaymentOption(details.paymentOption);
      }
    };

    try {
      const savedDraftRaw = sessionStorage.getItem("gvk_pending_booking");
      if (savedDraftRaw) {
        restoreFromDetails(JSON.parse(savedDraftRaw));
      }
    } catch {
      // Ignore sessionStorage read errors
    }

    if (paymentStatusParam === "confirmed") {
      setIsCompletingBooking(true);
      setPaymentMethod("razorpay");

      const finishConfirmed = (bookingDoc: any) => {
        if (bookingDoc) {
          restoreFromDetails({
            ...bookingDoc,
            experienceId: bookingDoc.experienceId || bookingDoc.bookingDetails?.experienceId,
            guestName: bookingDoc.guestName,
            date: bookingDoc.date,
            daysCount: bookingDoc.daysCount,
            guestCount: bookingDoc.guestCount,
            paymentOption: bookingDoc.paymentOption,
          });
          setConfirmedBookingData(bookingDoc);
        }
        const finalRef = bookingDoc?.bookingRef || bookingRefParam;
        const finalTxn = bookingDoc?.transactionId || paymentIdParam;
        if (finalRef) {
          setConfirmedBookingRef(finalRef);
          void fetch("/api/payment/notify", {
            method: "POST",
            keepalive: true,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ bookingRef: finalRef }),
          }).catch(() => {});
        }
        if (finalTxn) setConfirmedTxnId(finalTxn);

        const waMsg = [
          "*GVK RESORTS - BOOKING CONFIRMATION*",
          `Booking Ref: ${finalRef || "Confirmed"}`,
          `Transaction ID: ${finalTxn || "Razorpay"}`,
          `Guest Name: ${bookingDoc?.guestName || "Guest"}`,
          `Experience: ${bookingDoc?.experienceTitle || "GVK Resort Stay"}`,
          `Dates: ${bookingDoc?.formattedDate || bookingDoc?.date || ""}`,
          `Guests: ${bookingDoc?.guestCount || 1}`,
          `Amount Paid: Rs. ${Number(bookingDoc?.amountPaid || 0).toLocaleString("en-IN")}`,
        ].join("\n");
        setBookingWhatsAppUrl(
          `https://api.whatsapp.com/send?phone=916302848001&text=${encodeURIComponent(waMsg)}`
        );

        notifyAdminDataUpdated("website-booking");
        setAvailabilityRefreshKey((k) => k + 1);
        try {
          sessionStorage.removeItem("gvk_pending_booking");
        } catch {
          // Ignore storage error
        }
        setIsCompletingBooking(false);
        setBookingStep(6);
      };

      if (orderIdParam) {
        fetch(
          `/api/payment/booking-status?orderId=${encodeURIComponent(orderIdParam)}&bookingRef=${encodeURIComponent(bookingRefParam)}`
        )
          .then((r) => r.json())
          .then((data) => {
            if (data?.booking) {
              finishConfirmed(data.booking);
            } else {
              finishConfirmed(null);
            }
          })
          .catch(() => finishConfirmed(null));
      } else {
        finishConfirmed(null);
      }
      return;
    }

    if (paymentStatusParam === "failed") {
      activeOrderKeyRef.current = "";
      setActiveOrderId("");
      setIsRazorpayLoading(false);

      const showFailed = (orderDoc?: any) => {
        if (orderDoc?.bookingDetails) {
          restoreFromDetails({
            ...orderDoc.bookingDetails,
            paymentOption: orderDoc.paymentOption || orderDoc.bookingDetails.paymentOption,
          });
        }
        setPaymentFailureInfo({
          reason: reasonParam,
          code: codeParam,
          paymentId: paymentIdParam || undefined,
          orderId: orderIdParam || undefined,
          amount: Number(orderDoc?.amount) || 0,
        });
        setBookingStep(7);
      };

      if (orderIdParam) {
        fetch(`/api/payment/booking-status?orderId=${encodeURIComponent(orderIdParam)}`)
          .then((r) => r.json())
          .then((data) => showFailed(data?.order))
          .catch(() => showFailed(undefined));
      } else {
        showFailed(undefined);
      }
    }
  }, []);

  // UPI Countdown Timer
  useEffect(() => {
    if (bookingStep === 5 && paymentMethod === "upi" && upiTimerSeconds > 0) {
      const interval = setInterval(() => {
        setUpiTimerSeconds((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [bookingStep, paymentMethod, upiTimerSeconds]);

  // OTP Resend Timer
  useEffect(() => {
    if (bookingStep === 5 && (cardStage === "otp" || netBankingStage === "bank-otp") && otpResendSeconds > 0) {
      const interval = setInterval(() => {
        setOtpResendSeconds((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [bookingStep, cardStage, netBankingStage, otpResendSeconds]);

  // Backend Order Creator (validates live availability on server and deduplicates background pre-warm)
  const createOrderBackend = async (
    optionOverride?: "full" | "advance",
    silent = false
  ): Promise<string | null> => {
    const opt = optionOverride || paymentOption;
    const amount = opt === "full" ? finalTotal : advanceAmount;
    const orderKey = `${selectedDate}|${daysCount}|${amount}`;

    if (activeOrderId && activeOrderKeyRef.current === orderKey) {
      return activeOrderId;
    }

    if (inFlightOrderRef.current?.key === orderKey) {
      if (!silent) setIsOrderCreating(true);
      try {
        return await inFlightOrderRef.current.promise;
      } finally {
        if (!silent) setIsOrderCreating(false);
      }
    }

    if (!silent) setIsOrderCreating(true);
    const run = async (): Promise<string | null> => {
      try {
        const res = await fetch("/api/payment/create-order", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            amount,
            currency: "INR",
            paymentOption: opt,
            bookingDetails: {
              guestName: fullName || "Guest",
              email: email || "",
              phone: phone || "",
              experienceId: selectedExpKey,
              experienceTitle: currentExperience.displayTitle,
              guestCount,
              date: selectedDate,
              formattedDate: formattedDateRange || formattedDate,
              daysCount,
              duration: daysCount > 1 ? `${daysCount} Days (${currentExperience.duration})` : currentExperience.duration,
              totalAmount: finalTotal,
              payableAmount: amount,
              remainingAmount: opt === "full" ? 0 : Math.max(0, finalTotal - advanceAmount)
            }
          })
        });
        const data = await res.json();
        if (res.status === 409 || data.code === "DATE_UNAVAILABLE") {
          setLiveDateAvailable(false);
          setUnavailableDatesList(data.unavailableDates || [{ date: selectedDate, reason: "Unavailable" }]);
          setFormError("The resort is not available on your selected date. Please choose another date.");
          setBookingStep(1);
          return null;
        }
        if (data.ok && data.orderId) {
          activeOrderKeyRef.current = orderKey;
          if (data.key) razorpayOrderKeyRef.current = data.key;
          setActiveOrderId(data.orderId);
          return data.orderId;
        }
        if (!silent && data?.error) {
          setRazorpayNotice(data.error);
        }
      } catch (err) {
        console.error("Order creation network error:", err);
      }
      return null;
    };

    const promise = run();
    inFlightOrderRef.current = { key: orderKey, promise };
    try {
      return await promise;
    } finally {
      if (inFlightOrderRef.current?.promise === promise) {
        inFlightOrderRef.current = null;
      }
      if (!silent) setIsOrderCreating(false);
    }
  };

  // Helper to construct complete booking reservation details for WhatsApp (+91 6302848001)
  const getBookingWhatsAppUrl = (ref?: string, txn?: string) => {
    const bRef = ref || confirmedBookingRef || `GVK-2026-${Math.floor(10000 + Math.random() * 90000)}`;
    const tId = txn || confirmedTxnId || `TXN-${paymentMethod.toUpperCase()}-CONFIRMED`;
    const guestPhone = phone || "6302848001";
    const guestEmail = email || "Not Provided";
    const guestName = fullName || "Guest";
    const dates = formattedDateRange || formattedDate || selectedDate;
    const duration = daysCount > 1 ? `${daysCount} Days (${currentExperience.duration})` : currentExperience.duration;
    const total = finalTotal.toLocaleString("en-IN");
    const paid = payableAmount.toLocaleString("en-IN");
    const optionLabel = paymentOption === "advance" ? "Advance Booking" : "Full Payment";
    const remainingText =
      paymentOption === "advance" && remainingAmount > 0
        ? `• *Remaining Balance (Pay at Resort):* ₹${remainingAmount.toLocaleString("en-IN")}\n`
        : "";
    const methodLabel =
      paymentMethod === "razorpay" || confirmedBookingData?.paymentMethod === "razorpay"
        ? "Official Razorpay Standard Gateway (Verified)"
        : paymentMethod === "upi"
        ? `UPI (${selectedUpiApp === "phonepe" ? "PhonePe" : selectedUpiApp === "gpay" ? "Google Pay" : selectedUpiApp === "paytm" ? "Paytm" : "QR Scan"})`
        : paymentMethod === "card"
        ? `Credit / Debit Card (•••• ${cardNumber.replace(/\D/g, "").slice(-4) || "4242"})`
        : `Net Banking (${selectedBank})`;

    const msg = `*🌴 GVK RESORTS - BOOKING CONFIRMATION 🌴*
━━━━━━━━━━━━━━━━━━━━━━
📋 *Booking Reference:* ${bRef}
🔢 *Transaction ID:* ${tId}

👤 *GUEST INFORMATION*
• *Name:* ${guestName}
• *Phone:* ${guestPhone}
• *Email:* ${guestEmail}
• *Total Guests:* ${guestCount} Guests

🏡 *EXPERIENCE DETAILS*
• *Experience:* ${currentExperience.displayTitle}
• *Dates:* ${dates}
• *Duration:* ${duration}
• *Capacity:* ${currentExperience.capacity}

💳 *PAYMENT SUMMARY*
• *Total Package:* ₹${total}
• *Amount Paid:* ₹${paid} (${optionLabel})
${remainingText}• *Payment Method:* ${methodLabel}
• *Status:* Verified & Confirmed

📍 *RESORT HELPLINE & LOCATION*
• *Resort Helpline:* +91 6302848001
• *WhatsApp:* +91 6302848001
• *Address:* Survey No. 42/2, Warangal - Mulugu Road, Near Ghanpur, Warangal, Telangana 506002

Thank you for choosing GVK Resorts! We look forward to hosting you.`;

    return `https://wa.me/916302848001?text=${encodeURIComponent(msg)}`;
  };

  // Complete Booking Helper (persists verified booking to backend and transitions immediately to Step 6)
  const completeBooking = async (
    optionsOrPrefix?:
      | string
      | {
          customTxnPrefix?: string;
          paymentId?: string;
          orderId?: string;
          signature?: string;
          customMethod?: string;
        }
  ) => {
    if (isCompletingBookingRef.current) return;
    isCompletingBookingRef.current = true;
    setIsCompletingBooking(true);

    const opts =
      typeof optionsOrPrefix === "string"
        ? { customTxnPrefix: optionsOrPrefix }
        : optionsOrPrefix || {};
    const method = opts.customMethod || paymentMethod;
    const orderIdToVerify = opts.orderId || activeOrderId;
    const generatedPaymentId =
      opts.paymentId ||
      `TXN-${opts.customTxnPrefix || method.toUpperCase()}-${Math.floor(10000000 + Math.random() * 90000000)}`;
    const calculatedPayable = paymentOption === "full" ? finalTotal : advanceAmount;
    const calculatedRemaining = paymentOption === "full" ? 0 : Math.max(0, finalTotal - advanceAmount);

    try {
      const res = await fetch("/api/payment/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: orderIdToVerify,
          paymentId: generatedPaymentId,
          signature: opts.signature || undefined,
          paymentMethod: method,
          paymentOption,
          deferEmail: true,
          bookingDetails: {
            payableAmount: calculatedPayable,
            totalAmount: finalTotal,
            remainingAmount: calculatedRemaining,
            guestName: fullName || "Guest",
            email: email || "",
            phone: phone || "",
            experienceId: selectedExpKey,
            experienceTitle: currentExperience.displayTitle,
            guestCount,
            date: selectedDate,
            formattedDate: formattedDateRange || formattedDate,
            daysCount,
            duration: daysCount > 1 ? `${daysCount} Days (${currentExperience.duration})` : currentExperience.duration
          }
        })
      });

      const data = await res.json();
      if (res.status === 409 || data.code === "DATE_UNAVAILABLE") {
        setLiveDateAvailable(false);
        setUnavailableDatesList([{ date: data.conflictDate || selectedDate, reason: "Already Booked / Unavailable" }]);
        setFormError(data.error || "The resort is not available on your selected date. Please choose another date.");
        setIsUpiWaitingModalOpen(false);
        setBookingStep(1);
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }

      if (!res.ok || data.ok === false) {
        setIsUpiWaitingModalOpen(false);
        setPaymentFailureInfo({
          reason: data.error || "Payment verification could not be completed. Please try again.",
          code: data.code || "PAYMENT_VERIFICATION_FAILED",
          paymentId: generatedPaymentId,
          orderId: orderIdToVerify,
          amount: calculatedPayable,
        });
        setBookingStep(7);
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }

      const refToUse = data.bookingRef;
      const txnToUse = data.transactionId || generatedPaymentId;
      setConfirmedBookingRef(refToUse);
      setConfirmedTxnId(txnToUse);
      setConfirmedBookingData(data.booking);
      const waUrl = getBookingWhatsAppUrl(refToUse, txnToUse);
      setBookingWhatsAppUrl(waUrl);
      setAvailabilityRefreshKey((k) => k + 1);
      setIsUpiWaitingModalOpen(false);
      setPaymentFailureInfo(null);
      setBookingStep(6);
      window.scrollTo({ top: 0, behavior: "smooth" });

      if (refToUse) {
        void fetch("/api/payment/notify", {
          method: "POST",
          keepalive: true,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ bookingRef: refToUse }),
        }).catch(() => {});
      }
      notifyAdminDataUpdated("website-booking");
    } catch (err) {
      console.warn("Backend verification error:", err);
      setIsUpiWaitingModalOpen(false);
      setPaymentFailureInfo({
        reason: "Unable to confirm payment with the server right now. Please try again.",
        code: "VERIFICATION_NETWORK_ERROR",
        paymentId: generatedPaymentId,
        orderId: orderIdToVerify,
        amount: calculatedPayable,
      });
      setBookingStep(7);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } finally {
      isCompletingBookingRef.current = false;
      setIsCompletingBooking(false);
    }
  };

  const loadRazorpayScript = () =>
    new Promise<boolean>((resolve) => {
      if ((window as any).Razorpay) return resolve(true);
      const existing = document.querySelector<HTMLScriptElement>('script[src="https://checkout.razorpay.com/v1/checkout.js"]');
      if (existing) {
        existing.addEventListener("load", () => resolve(true), { once: true });
        existing.addEventListener("error", () => resolve(false), { once: true });
        return;
      }
      const s = document.createElement("script");
      s.src = "https://checkout.razorpay.com/v1/checkout.js";
      s.async = true;
      s.onload = () => resolve(true);
      s.onerror = () => resolve(false);
      document.body.appendChild(s);
    });

  // Launch Official Razorpay Standard Checkout (Redirect Mode + Razorpay Blue Theme)
  const handleOpenRazorpayCheckout = async () => {
    setRazorpayNotice("");
    setPaymentFailureInfo(null);
    setIsRazorpayLoading(true);

    try {
      sessionStorage.setItem(
        "gvk_pending_booking",
        JSON.stringify({
          experienceId: selectedExpKey,
          date: selectedDate,
          daysCount,
          guestCount,
          fullName,
          phone,
          email,
          paymentOption,
        })
      );
    } catch {
      // Ignore sessionStorage errors
    }

    const expectedKey = `${selectedDate}|${daysCount}|${payableAmount}`;
    const [scriptLoaded, ordId] = await Promise.all([
      loadRazorpayScript(),
      activeOrderId && activeOrderKeyRef.current === expectedKey
        ? Promise.resolve(activeOrderId)
        : createOrderBackend(paymentOption, false),
    ]);

    if (!scriptLoaded) {
      setIsRazorpayLoading(false);
      setPaymentFailureInfo({
        reason: "Razorpay checkout could not load. Please check your internet connection and try again.",
        code: "GATEWAY_SCRIPT_ERROR",
        amount: payableAmount,
      });
      setBookingStep(7);
      return;
    }

    if (!ordId) {
      setIsRazorpayLoading(false);
      return;
    }

    const key = razorpayOrderKeyRef.current || gatewayConfig?.keyId || "rzp_test_GVKResorts2026";
    const callbackUrl = `${window.location.origin}/api/payment/razorpay-callback?fallbackOrderId=${encodeURIComponent(ordId)}`;
    let outcomeHandled = false;
    let rzpInstance: any = null;

    const triggerFailedScreen = (errPayload: any) => {
      if (outcomeHandled) return;
      outcomeHandled = true;
      try {
        rzpInstance?.close?.();
      } catch {
        // Ignore close error
      }
      activeOrderKeyRef.current = "";
      setActiveOrderId("");
      setIsRazorpayLoading(false);

      const failCode = String(errPayload?.code || "PAYMENT_FAILED");
      const failReason = String(
        errPayload?.description ||
          errPayload?.reason ||
          "Your payment could not be processed by Razorpay. Please try again."
      );
      const failPaymentId = String(errPayload?.metadata?.payment_id || "");
      const failOrderId = String(errPayload?.metadata?.order_id || ordId || "");

      void fetch("/api/payment/failed", {
        method: "POST",
        keepalive: true,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: failOrderId,
          paymentId: failPaymentId,
          code: failCode,
          reason: failReason,
        }),
      }).catch(() => {});

      setPaymentFailureInfo({
        reason: failReason,
        code: failCode,
        paymentId: failPaymentId || undefined,
        orderId: failOrderId || undefined,
        amount: payableAmount,
      });
      setBookingStep(7);
      window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const razorpayOptions = {
      key,
      amount: payableAmount * 100,
      currency: "INR",
      name: gatewayConfig?.merchantName || "GVK Resorts Private Limited",
      description: `${currentExperience.displayTitle} (${daysCount} ${daysCount === 1 ? "Day" : "Days"})`,
      order_id: ordId && ordId.startsWith("order_") && !ordId.includes("mock") ? ordId : undefined,
      redirect: true,
      callback_url: callbackUrl,
      prefill: {
        name: fullName || "Guest",
        email: email || "",
        contact: phone || ""
      },
      notes: {
        experience: currentExperience.displayTitle,
        guests: String(guestCount),
        date: selectedDate,
        paymentOption,
      },
      theme: {
        color: "#3395FF",
        backdrop_color: "rgba(7, 38, 84, 0.78)"
      },
      modal: {
        confirm_close: true,
        ondismiss: function () {
          setIsRazorpayLoading(false);
          if (!outcomeHandled) {
            setRazorpayNotice("Your payment checkout was closed before completion. Click Pay below whenever you're ready.");
          }
        }
      }
    };

    try {
      rzpInstance = new (window as any).Razorpay(razorpayOptions);
      rzpInstance.on("payment.failed", function (resp: any) {
        triggerFailedScreen(resp?.error || {});
      });
      rzpInstance.open();
    } catch (err: any) {
      triggerFailedScreen({
        code: "GATEWAY_INIT_ERROR",
        description: err?.message || "Could not launch Razorpay checkout. Please try again.",
      });
    }
  };

  // Inspect database bookings helper
  const handleViewAllBookings = async () => {
    setIsLoadingBookings(true);
    setShowAllBookingsModal(true);
    try {
      const res = await fetch("/api/bookings");
      const data = await res.json();
      if (data.ok && Array.isArray(data.bookings)) {
        setAllBookingsList(data.bookings);
      }
    } catch (err) {
      console.warn("Could not load bookings list:", err);
    } finally {
      setIsLoadingBookings(false);
    }
  };

  // Card Formatters
  const handleCardNumberChange = (val: string) => {
    const raw = val.replace(/\D/g, "").slice(0, 16);
    const formatted = raw.replace(/(\d{4})(?=\d)/g, "$1  ");
    setCardNumber(formatted);
    if (cardError) setCardError("");
  };

  const handleCardExpiryChange = (val: string) => {
    const raw = val.replace(/\D/g, "").slice(0, 4);
    if (raw.length >= 3) {
      setCardExpiry(`${raw.slice(0, 2)} / ${raw.slice(2)}`);
    } else {
      setCardExpiry(raw);
    }
    if (cardError) setCardError("");
  };

  const handleCardCvvChange = (val: string) => {
    setCardCvv(val.replace(/\D/g, "").slice(0, 4));
    if (cardError) setCardError("");
  };

  // OTP Box Handlers
  const handleOtpBoxChange = (
    index: number,
    val: string,
    otpState: string[],
    setOtpState: React.Dispatch<React.SetStateAction<string[]>>,
    idPrefix: string
  ) => {
    const char = val.replace(/[^0-9]/g, "").slice(-1);
    const newOtp = [...otpState];
    newOtp[index] = char;
    setOtpState(newOtp);

    if (char && index < 5) {
      const nextInput = document.getElementById(`${idPrefix}-${index + 1}`);
      nextInput?.focus();
    }
  };

  const handleOtpBoxKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>,
    otpState: string[],
    setOtpState: React.Dispatch<React.SetStateAction<string[]>>,
    idPrefix: string
  ) => {
    if (e.key === "Backspace" && !otpState[index] && index > 0) {
      const prevInput = document.getElementById(`${idPrefix}-${index - 1}`);
      prevInput?.focus();
    }
  };

  const handleOtpBoxPaste = (
    e: React.ClipboardEvent<HTMLInputElement>,
    setOtpState: React.Dispatch<React.SetStateAction<string[]>>,
    idPrefix: string
  ) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/[^0-9]/g, "").slice(0, 6);
    if (!pasted) return;
    const newOtp = ["", "", "", "", "", ""];
    for (let i = 0; i < pasted.length; i++) {
      newOtp[i] = pasted[i];
    }
    setOtpState(newOtp);
    const targetIdx = Math.min(5, pasted.length - 1);
    document.getElementById(`${idPrefix}-${targetIdx}`)?.focus();
  };

  const handleUpiAppSelect = (appName: "phonepe" | "gpay" | "paytm") => {
    setSelectedUpiApp(appName);
    setIsUpiWaitingModalOpen(true);
    const vpa = gatewayConfig?.upiVpa || "6302848001@ybl";
    const name = encodeURIComponent(gatewayConfig?.merchantName || "REGULA SHIVA");
    const note = encodeURIComponent(`Booking ${currentExperience.displayTitle}`);
    const amt = payableAmount;
    
    let deepLink = `upi://pay?pa=${vpa}&pn=${name}&am=${amt}&cu=INR&tn=${note}`;
    if (appName === "phonepe") {
      deepLink = `phonepe://pay?pa=${vpa}&pn=${name}&am=${amt}&cu=INR&tn=${note}`;
    } else if (appName === "gpay") {
      deepLink = `tez://upi/pay?pa=${vpa}&pn=${name}&am=${amt}&cu=INR&tn=${note}`;
    } else if (appName === "paytm") {
      deepLink = `paytmmp://pay?pa=${vpa}&pn=${name}&am=${amt}&cu=INR&tn=${note}`;
    }

    try {
      window.location.href = deepLink;
    } catch {
      // In web browser without native handler
    }
  };

  const currentExperience = experiencesData[selectedExpKey] || experiencesData["day-outing"];

  // Pure helper: evaluate date range availability instantaneously from loaded monthAvailabilityMap
  const evaluateRangeFromMap = (
    startKey: string,
    days: number,
    availMap: Record<string, { available: boolean; state: string; reason?: string }>
  ) => {
    if (!startKey) {
      return {
        allKnown: false,
        available: null as boolean | null,
        unavailableDates: [] as Array<{ date: string; reason: string }>,
      };
    }
    const parts = startKey.split("-").map(Number);
    if (parts.length !== 3) {
      return {
        allKnown: false,
        available: null as boolean | null,
        unavailableDates: [] as Array<{ date: string; reason: string }>,
      };
    }
    const [y, m, d] = parts;
    const nowIst = new Date(Date.now() + (330 + new Date().getTimezoneOffset()) * 60000);
    const todayKeyIST = `${nowIst.getFullYear()}-${String(nowIst.getMonth() + 1).padStart(2, "0")}-${String(
      nowIst.getDate()
    ).padStart(2, "0")}`;

    const unavailable: Array<{ date: string; reason: string }> = [];
    let allKnown = true;
    const count = Math.max(1, days);
    for (let i = 0; i < count; i++) {
      const dt = new Date(Date.UTC(y, m - 1, d + i));
      const key = `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, "0")}-${String(
        dt.getUTCDate()
      ).padStart(2, "0")}`;
      if (key < todayKeyIST) {
        unavailable.push({ date: key, reason: "Past Date" });
        continue;
      }
      const entry = availMap[key];
      if (!entry) {
        allKnown = false;
      } else if (!entry.available) {
        unavailable.push({ date: key, reason: entry.reason || "Unavailable" });
      }
    }
    if (unavailable.length > 0) {
      return { allKnown: true, available: false, unavailableDates: unavailable };
    }
    return allKnown
      ? { allKnown: true, available: true, unavailableDates: [] }
      : { allKnown: false, available: null as boolean | null, unavailableDates: [] };
  };

  const fetchAvailabilityJson = async (
    url: string,
    {
      timeoutMs = 15000,
      retries = 1,
      externalSignal,
    }: { timeoutMs?: number; retries?: number; externalSignal?: AbortSignal } = {}
  ) => {
    let lastErr: any = null;
    for (let attempt = 0; attempt <= retries; attempt++) {
      if (externalSignal?.aborted) {
        const abortErr = new Error("Aborted");
        abortErr.name = "AbortError";
        throw abortErr;
      }

      const controller = new AbortController();
      let timedOut = false;
      const onExternalAbort = () => controller.abort();
      if (externalSignal) {
        externalSignal.addEventListener("abort", onExternalAbort, { once: true });
      }
      const timeoutId = window.setTimeout(() => {
        timedOut = true;
        controller.abort();
      }, timeoutMs);

      try {
        const res = await fetch(url, {
          cache: "no-store",
          signal: controller.signal,
        });
        const data = await res.json().catch(() => null);
        if (!res.ok || !data || data.ok === false) {
          throw new Error(data?.error || `Availability service returned ${res.status}`);
        }
        return data;
      } catch (err: any) {
        lastErr = err;
        if (externalSignal?.aborted) {
          throw err;
        }
        if (attempt < retries && (timedOut || err?.name !== "AbortError")) {
          await new Promise((r) => window.setTimeout(r, 250));
          continue;
        }
        throw err;
      } finally {
        window.clearTimeout(timeoutId);
        if (externalSignal) {
          externalSignal.removeEventListener("abort", onExternalAbort);
        }
      }
    }
    throw lastErr || new Error("Could not verify availability.");
  };

  calendarMonthKeyRef.current = `${calendarView.year}-${String(calendarView.month + 1).padStart(2, "0")}`;

  // Live availability auto-sync: instant cross-tab broadcast + lightweight background stamp poll (2.5s)
  useEffect(() => {
    let disposed = false;
    let stampInFlight = false;
    let lastForcedAt = 0;

    const triggerLiveRefresh = (forceResetStamp = false) => {
      if (disposed) return;
      if (forceResetStamp) {
        lastAvailabilityStampRef.current = null;
      }
      const now = Date.now();
      if (!forceResetStamp && now - lastForcedAt < 800) return;
      lastForcedAt = now;
      setAvailabilityRefreshKey((k) => k + 1);
    };

    const pollAvailabilityStamp = async () => {
      if (disposed || stampInFlight) return;
      if (typeof document !== "undefined" && document.visibilityState !== "visible") return;
      const monthKey = calendarMonthKeyRef.current;
      if (!monthKey) return;

      stampInFlight = true;
      try {
        const data = await fetchAvailabilityJson(
          `/api/availability?stamp=1&month=${encodeURIComponent(monthKey)}`,
          { timeoutMs: 8000, retries: 0 }
        );
        if (disposed || !data?.ok || !data?.stamp) return;

        const prev = lastAvailabilityStampRef.current;
        if (!prev || prev.monthKey !== monthKey) {
          lastAvailabilityStampRef.current = { monthKey, stamp: data.stamp };
          return;
        }
        if (prev.stamp !== data.stamp) {
          lastAvailabilityStampRef.current = { monthKey, stamp: data.stamp };
          triggerLiveRefresh(false);
        }
      } catch {
        // Silent retry on next poll interval
      } finally {
        stampInFlight = false;
      }
    };

    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        void pollAvailabilityStamp();
      }
    };
    const onFocusOrOnline = () => {
      void pollAvailabilityStamp();
    };

    let channel: BroadcastChannel | null = null;
    try {
      if (typeof BroadcastChannel !== "undefined") {
        channel = new BroadcastChannel("gvk_admin_sync");
        channel.onmessage = () => triggerLiveRefresh(true);
      }
    } catch {
      // Ignore if BroadcastChannel is unavailable
    }

    const onStorage = (e: StorageEvent) => {
      if (e.key === "gvk_admin_sync_ts") {
        triggerLiveRefresh(true);
      }
    };

    window.addEventListener("focus", onFocusOrOnline);
    window.addEventListener("online", onFocusOrOnline);
    window.addEventListener("storage", onStorage);
    document.addEventListener("visibilitychange", onVisibility);
    const pollTimer = window.setInterval(() => {
      void pollAvailabilityStamp();
    }, 2500);

    return () => {
      disposed = true;
      window.clearInterval(pollTimer);
      window.removeEventListener("focus", onFocusOrOnline);
      window.removeEventListener("online", onFocusOrOnline);
      window.removeEventListener("storage", onStorage);
      document.removeEventListener("visibilitychange", onVisibility);
      if (channel) {
        try {
          channel.close();
        } catch {
          // Ignore close error
        }
      }
    };
  }, []);

  // Fetch monthly calendar availability from backend whenever visible month changes or live sync triggers
  useEffect(() => {
    const monthKey = `${calendarView.year}-${String(calendarView.month + 1).padStart(2, "0")}`;
    let cancelled = false;
    const controller = new AbortController();

    fetchAvailabilityJson(`/api/availability?month=${encodeURIComponent(monthKey)}&fresh=1`, {
      timeoutMs: 15000,
      retries: 1,
      externalSignal: controller.signal,
    })
      .then((data) => {
        if (!cancelled && data.ok && Array.isArray(data.days)) {
          if (typeof data.stamp === "string" && data.stamp) {
            lastAvailabilityStampRef.current = { monthKey, stamp: data.stamp };
          }
          const mergedNext: Record<string, { available: boolean; state: string; reason?: string }> = {
            ...monthAvailabilityMapRef.current,
          };
          for (const day of data.days) {
            mergedNext[day.date] = {
              available: Boolean(day.available),
              state: day.state,
              reason: day.reason,
            };
          }
          monthAvailabilityMapRef.current = mergedNext;
          monthLastLoadedAtRef.current[monthKey] = Date.now();
          setMonthAvailabilityMap(mergedNext);

          // Immediately resolve latest selectedDate availability if covered by the loaded month
          const latestSel = selectedSelectionRef.current;
          if (latestSel.selectedDate) {
            const instant = evaluateRangeFromMap(latestSel.selectedDate, latestSel.daysCount, mergedNext);
            if (instant.allKnown && instant.available !== null) {
              setLiveDateAvailable(instant.available);
              setUnavailableDatesList(instant.unavailableDates);
              setIsCheckingAvailability(false);
              lastVerifiedAvailRef.current = {
                key: `${latestSel.selectedDate}|${latestSel.daysCount}`,
                available: instant.available,
                at: Date.now(),
              };
            }
          }
        }
      })
      .catch((err) => {
        if (err?.name !== "AbortError") {
          console.warn("Availability calendar sync notice:", err);
        }
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [calendarView.year, calendarView.month, availabilityRefreshKey]);

  // Check exact date range availability: instant via cached month map, plus deduplicated live server sync
  useEffect(() => {
    const refreshTriggered = handledRangeRefreshKeyRef.current !== availabilityRefreshKey;
    handledRangeRefreshKeyRef.current = availabilityRefreshKey;

    if (!selectedDate) {
      setLiveDateAvailable(null);
      setUnavailableDatesList([]);
      setIsCheckingAvailability(false);
      return;
    }

    const verKey = `${selectedDate}|${daysCount}`;
    const instant = evaluateRangeFromMap(selectedDate, daysCount, monthAvailabilityMapRef.current);

    if (instant.allKnown && instant.available !== null) {
      setLiveDateAvailable(instant.available);
      setUnavailableDatesList(instant.unavailableDates);
      setIsCheckingAvailability(false);
    } else if (lastVerifiedAvailRef.current?.key !== verKey) {
      // Show subtle loading indicator only when we do not already know this date's status
      setLiveDateAvailable(null);
      setIsCheckingAvailability(true);
    }

    // If month calendar just verified this exact range in the last 3s (and no live refresh occurred), skip redundant call
    if (
      !refreshTriggered &&
      instant.allKnown &&
      lastVerifiedAvailRef.current?.key === verKey &&
      Date.now() - lastVerifiedAvailRef.current.at < 3000
    ) {
      return;
    }

    let cancelled = false;
    const promise = (
      !refreshTriggered && inFlightDateCheckRef.current?.key === verKey
        ? inFlightDateCheckRef.current.promise
        : (() => {
            const p = fetchAvailabilityJson(
              `/api/availability?date=${encodeURIComponent(selectedDate)}&daysCount=${daysCount}&fresh=1`,
              { timeoutMs: 15000, retries: 1 }
            ).then((data) => ({
              ok: Boolean(data.ok),
              available: Boolean(data.available),
              unavailableDates: Array.isArray(data.unavailableDates) ? data.unavailableDates : [],
            }));
            inFlightDateCheckRef.current = { key: verKey, promise: p };
            p.finally(() => {
              if (inFlightDateCheckRef.current?.promise === p) {
                inFlightDateCheckRef.current = null;
              }
            });
            return p;
          })()
    );

    promise
      .then((data) => {
        if (!cancelled && data.ok) {
          setLiveDateAvailable(data.available);
          setUnavailableDatesList(data.unavailableDates);
          lastVerifiedAvailRef.current = {
            key: verKey,
            available: data.available,
            at: Date.now(),
          };
        }
      })
      .catch((err) => {
        if (!cancelled && err?.name !== "AbortError") {
          console.warn("Availability check notice:", err);
        }
      })
      .finally(() => {
        if (!cancelled) setIsCheckingAvailability(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedDate, daysCount, availabilityRefreshKey]);

  // Derived availability state backed strictly by backend database (no hardcoded dates)
  const isDateAvailable = useMemo(() => {
    if (!selectedDate) return null;
    if (forceUnavailable) return false;
    return liveDateAvailable;
  }, [selectedDate, forceUnavailable, liveDateAvailable]);

  const handleIncrementGuests = () => {
    setGuestCount(prev => Math.min(currentExperience.maxGuests, prev + 1));
  };

  const handleDecrementGuests = () => {
    setGuestCount(prev => Math.max(1, prev - 1));
  };

  const handleGuestInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawVal = e.target.value;
    if (rawVal === "") {
      setGuestInputStr("");
      return;
    }
    const cleaned = rawVal.replace(/[^0-9]/g, "");
    if (!cleaned) {
      setGuestInputStr("");
      return;
    }
    setGuestInputStr(cleaned);
    const parsed = parseInt(cleaned, 10);
    if (!isNaN(parsed) && parsed >= 1) {
      if (parsed > currentExperience.maxGuests) {
        setGuestCount(currentExperience.maxGuests);
      } else {
        setGuestCount(parsed);
      }
    }
  };

  const handleGuestInputBlur = () => {
    const parsed = parseInt(guestInputStr, 10);
    if (!guestInputStr || isNaN(parsed) || parsed < 1) {
      setGuestCount(1);
      setGuestInputStr("1");
    } else if (parsed > currentExperience.maxGuests) {
      setGuestCount(currentExperience.maxGuests);
      setGuestInputStr(String(currentExperience.maxGuests));
    } else {
      setGuestCount(parsed);
      setGuestInputStr(String(parsed));
    }
  };

  const handleGuestInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowUp") {
      e.preventDefault();
      handleIncrementGuests();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      handleDecrementGuests();
    } else if (e.key === "Enter") {
      (e.target as HTMLInputElement).blur();
    }
  };

  // Helper for strict email validation including provider typo detection (e.g. gmail.co -> gmail.com)
  const validateEmailFormat = (emailStr: string): { isValid: boolean; error: string } => {
    const val = emailStr.trim().toLowerCase();
    if (!val) {
      return { isValid: false, error: "Please enter your email address." };
    }

    if (/\s/.test(val)) {
      return { isValid: false, error: "Email address cannot contain spaces." };
    }

    const atParts = val.split("@");
    if (atParts.length !== 2) {
      return { isValid: false, error: "Please enter a valid email address with '@'." };
    }

    const [localPart, domainPart] = atParts;
    if (!localPart || localPart.length < 2) {
      return { isValid: false, error: "Email username before '@' is too short." };
    }

    if (localPart.startsWith(".") || localPart.endsWith(".") || localPart.includes("..")) {
      return { isValid: false, error: "Email address format is invalid." };
    }

    if (!domainPart.includes(".")) {
      return { isValid: false, error: "Please enter a complete domain (e.g. @gmail.com)." };
    }

    const domainParts = domainPart.split(".");
    const domainName = domainParts[0];
    const tld = domainParts[domainParts.length - 1];

    if (tld.length < 2 || !/^[a-z]+$/.test(tld)) {
      return { isValid: false, error: "Please enter a valid domain extension (e.g. .com)." };
    }

    // Common typo extensions
    if (["con", "comm", "cpm", "c", "cm", "ocm"].includes(tld)) {
      return { isValid: false, error: "Invalid domain extension. Did you mean .com?" };
    }

    // Gmail provider checks
    if (["gmail", "gamil", "gmial", "gmaill"].includes(domainName)) {
      if (domainName !== "gmail") {
        return { isValid: false, error: "Did you mean @gmail.com?" };
      }
      if (tld !== "com") {
        return { isValid: false, error: `Did you mean @gmail.com? (entered @${domainPart})` };
      }
    }

    // Yahoo checks
    if (["yahoo", "yaho", "ymail"].includes(domainName)) {
      const fullExt = domainParts.slice(1).join(".");
      if (!["com", "in", "co.in", "co.uk"].includes(fullExt) && !["com", "in"].includes(tld)) {
        return { isValid: false, error: "Did you mean @yahoo.com or @yahoo.in?" };
      }
    }

    // Outlook / Hotmail
    if (["outlook", "hotmail"].includes(domainName)) {
      if (!["com", "in"].includes(tld)) {
        return { isValid: false, error: `Did you mean @${domainName}.com?` };
      }
    }

    // iCloud
    if (domainName === "icloud" && tld !== "com") {
      return { isValid: false, error: "Did you mean @icloud.com?" };
    }

    if (tld === "co" && ["gmail", "hotmail", "icloud", "rediffmail", "aol"].includes(domainName)) {
      return { isValid: false, error: `Did you mean @${domainName}.com?` };
    }

    const standardRegex = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/;
    if (!standardRegex.test(val)) {
      return { isValid: false, error: "Please enter a valid email address (e.g. name@example.com)." };
    }

    return { isValid: true, error: "" };
  };

  // Validation checks for Step 1
  const phoneValidation = useMemo(() => validatePhoneNumber(phone), [phone]);
  const isPhoneComplete = phoneValidation.isValid;
  const phoneError = phoneValidation.error;

  const emailValidation = useMemo(() => validateEmail(email), [email]);
  const isEmailValid = emailValidation.isValid;
  const emailError = emailValidation.error;

  const isNameValid = useMemo(() => {
    return fullName.trim().length >= 2;
  }, [fullName]);

  const isDateValid = useMemo(() => {
    return Boolean(selectedDate && isDateAvailable !== false);
  }, [selectedDate, isDateAvailable]);

  const isFormValid = Boolean(isDateValid && isNameValid && isPhoneComplete && isEmailValid);

  const handleReviewDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDate) {
      setFormError("Please select a date for your visit.");
      return;
    }
    if (isDateAvailable === false) {
      setFormError("The resort is not available on your selected date. Please choose another date.");
      return;
    }
    if (!isNameValid) {
      setFormError("Please enter your full name.");
      return;
    }
    if (!isPhoneComplete) {
      setFormError("Please enter a complete 10-digit phone number.");
      return;
    }
    if (!isEmailValid) {
      setFormError(emailError || "Please enter a valid email address.");
      return;
    }

    // Re-verify live availability against database only if not freshly confirmed within 30s
    const verKey = `${selectedDate}|${daysCount}`;
    const recentlyVerified =
      lastVerifiedAvailRef.current &&
      lastVerifiedAvailRef.current.key === verKey &&
      lastVerifiedAvailRef.current.available &&
      Date.now() - lastVerifiedAvailRef.current.at < 30000;

    if (!recentlyVerified) {
      try {
        if (liveDateAvailable === null) setIsCheckingAvailability(true);
        const data =
          inFlightDateCheckRef.current?.key === verKey
            ? await inFlightDateCheckRef.current.promise
            : await fetchAvailabilityJson(
                `/api/availability?date=${encodeURIComponent(selectedDate)}&daysCount=${daysCount}`,
                { timeoutMs: 15000, retries: 1 }
              );
        if (!data.ok || !data.available) {
          setLiveDateAvailable(false);
          setUnavailableDatesList(Array.isArray(data.unavailableDates) ? data.unavailableDates : []);
          lastVerifiedAvailRef.current = { key: verKey, available: false, at: Date.now() };
          setFormError("The resort is not available on your selected date. Please choose another date.");
          return;
        }
        setLiveDateAvailable(true);
        lastVerifiedAvailRef.current = { key: verKey, available: true, at: Date.now() };
      } catch {
        setFormError("Could not confirm live date availability. Please try again.");
        return;
      } finally {
        setIsCheckingAvailability(false);
      }
    }

    setFormError("");
    activeOrderKeyRef.current = "";
    setActiveOrderId("");
    setBookingStep(2);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Pricing calculations based on selected experience and daysCount
  const singleDayPrice = currentExperience.price;
  const basePrice = singleDayPrice * daysCount;
  const finalTotal = basePrice;

  // Advance and payable amounts
  const advanceAmount = useMemo(() => {
    if (daysCount === 1) {
      if (selectedExpKey === "day-outing") return 7000;
      if (selectedExpKey === "overnight-stay") return 10000;
      if (selectedExpKey === "celebrations") return 20000;
    }
    return Math.round((finalTotal * 0.5) / 500) * 500;
  }, [selectedExpKey, finalTotal, daysCount]);

  const payableAmount = paymentOption === "full" ? finalTotal : advanceAmount;
  const remainingAmount = Math.max(0, finalTotal - payableAmount);

  // Pre-load Razorpay checkout script and pre-create backend order as soon as user reaches Step 3 or Step 4
  useEffect(() => {
    if ((bookingStep === 3 || bookingStep === 4) && selectedDate) {
      if (gatewayConfig?.isConfigured !== false) {
        void loadRazorpayScript();
      }
      void createOrderBackend(paymentOption, true);
    }
  }, [bookingStep, selectedDate, daysCount, paymentOption, finalTotal, advanceAmount, gatewayConfig?.isConfigured]);

  // Generate real, 100% compliant scannable UPI QR code (NPCI standard)
  useEffect(() => {
    const vpa = gatewayConfig?.upiVpa || "6302848001@ybl";
    const payeeName = gatewayConfig?.merchantName || "REGULA SHIVA";
    const note = `GVK Resorts ${currentExperience.displayTitle}`;
    const upiUri = `upi://pay?pa=${vpa}&pn=${encodeURIComponent(payeeName)}&am=${payableAmount}&cu=INR&tn=${encodeURIComponent(note)}`;

    QRCode.toDataURL(upiUri, {
      width: 280,
      margin: 1,
      color: {
        dark: "#1e252b",
        light: "#ffffff"
      },
      errorCorrectionLevel: "H"
    })
      .then((url) => {
        setUpiQrDataUrl(url);
      })
      .catch((err) => {
        console.error("Failed to generate UPI QR code:", err);
      });
  }, [payableAmount, gatewayConfig, currentExperience]);

  // Create backend order and enter Step 5 for the chosen payment method
  const handleProceedToSelectedGateway = async () => {
    const createdOrderId = await createOrderBackend();
    if (!createdOrderId) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    setBookingStep(5);
    if (paymentMethod === "card") {
      setCardStage("details");
      setCardOtp(["", "", "", "", "", ""]);
      setCardOtpError("");
      setCardError("");
    } else if (paymentMethod === "upi") {
      setSelectedUpiApp(null);
      setIsUpiWaitingModalOpen(false);
      setUpiTimerSeconds(299);
    } else if (paymentMethod === "netbanking") {
      setNetBankingStage("select-bank");
      setNetBankingOtp(["", "", "", "", "", ""]);
      setNetBankingOtpError("");
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Shared right-column summary box for Step 3 (Payment Option) & Step 4 (Select Payment Method)
  const renderCompleteDetailsSummary = () => (
    <div className="lg:col-span-5 bg-white border border-[#e8e4db] rounded-[4px] p-[24px] sm:p-[28px] flex flex-col gap-[24px]">
      {/* 1. BOOKING DETAILS */}
      <div className="border-b border-[#f0ede6] pb-[20px]">
        <h2 className="font-['Lora:Medium'] font-medium text-[18px] text-[#1e252b] mb-[14px]">
          1. BOOKING DETAILS
        </h2>
        <ul className="flex flex-col gap-[10px] text-[14px]">
          <li className="flex items-baseline gap-[6px]">
            <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b] shrink-0">• Experience:</span>
            <span className="font-['Lora:Regular'] font-normal text-[14px] text-[#4f5661]">{currentExperience.displayTitle}</span>
          </li>
          <li className="flex items-baseline gap-[6px]">
            <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b] shrink-0">• Dates:</span>
            <span className="font-['Lora:Regular'] font-normal text-[14px] text-[#4f5661]">{formattedDateRange || formattedDate}</span>
          </li>
          <li className="flex items-baseline gap-[6px]">
            <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b] shrink-0">• Planning For:</span>
            <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#7c510a]">{daysCount} {daysCount === 1 ? "Day" : "Days"}</span>
          </li>
          <li className="flex items-baseline gap-[6px]">
            <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b] shrink-0">• Duration:</span>
            <span className="font-['Lora:Regular'] font-normal text-[14px] text-[#4f5661]">
              {daysCount > 1 ? `${daysCount} Days (${currentExperience.duration})` : currentExperience.duration}
            </span>
          </li>
          <li className="flex items-baseline gap-[6px]">
            <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b] shrink-0">• Number of Guests:</span>
            <span className="font-['Lora:Regular'] font-normal text-[14px] text-[#4f5661]">{guestCount} Guests</span>
          </li>
        </ul>
      </div>

      {/* 2. GUEST DETAILS */}
      <div className="border-b border-[#f0ede6] pb-[20px]">
        <h2 className="font-['Lora:Medium'] font-medium text-[18px] text-[#1e252b] mb-[14px]">
          2. GUEST DETAILS
        </h2>
        <ul className="flex flex-col gap-[10px] text-[14px]">
          <li className="flex items-baseline gap-[6px]">
            <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b] shrink-0">• Full Name:</span>
            <span className="font-['Lora:Regular'] font-normal text-[14px] text-[#4f5661]">{fullName || "Shiva Designer"}</span>
          </li>
          <li className="flex items-baseline gap-[6px]">
            <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b] shrink-0">• Phone Number:</span>
            <span className="font-['Lora:Regular'] font-normal text-[14px] text-[#4f5661]">{phone || "6302848001"}</span>
          </li>
          <li className="flex items-baseline gap-[6px]">
            <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b] shrink-0">• Email Address:</span>
            <span className="font-['Lora:Regular'] font-normal text-[14px] text-[#4f5661]">{email || "shivadesignerr@gmail.com"}</span>
          </li>
        </ul>
      </div>

      {/* 3. PRICE SUMMARY */}
      <div className={paymentOption === "advance" ? "border-b border-[#f0ede6] pb-[20px]" : "pb-[4px]"}>
        <h2 className="font-['Lora:Medium'] font-medium text-[18px] text-[#1e252b] mb-[14px]">
          3. PRICE SUMMARY
        </h2>
        <ul className="flex flex-col gap-[10px] text-[14px]">
          <li className="flex items-center justify-between">
            <span className="font-['Lora:Regular'] font-normal text-[14px] text-[#1e252b]">
              • {currentExperience.displayTitle} {daysCount > 1 ? `(${daysCount} Days × ₹${currentExperience.price.toLocaleString("en-IN")})` : ""}
            </span>
            <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b]">₹{basePrice.toLocaleString("en-IN")}</span>
          </li>
          <li className="flex items-center justify-between pt-[10px] border-t border-[#f0ede6] text-[#1e252b]">
            <span className="font-['Lora:Medium'] font-medium text-[14px]">• TOTAL</span>
            <span className="font-['Lora:Medium'] font-medium text-[14px]">₹{finalTotal.toLocaleString("en-IN")}</span>
          </li>
        </ul>
      </div>

      {/* 4. PAYMENT SUMMARY (If advance chosen) */}
      {paymentOption === "advance" && (
        <div className="pb-[4px]">
          <h2 className="font-['Lora:Medium'] font-medium text-[18px] text-[#1e252b] mb-[14px]">
            4. PAYMENT SUMMARY
          </h2>
          <ul className="flex flex-col gap-[10px] text-[14px]">
            <li className="flex items-center justify-between">
              <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b]">• Paying Now:</span>
              <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b]">₹{advanceAmount.toLocaleString("en-IN")}</span>
            </li>
            <li className="flex items-center justify-between">
              <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b]">• Remaining Amount:</span>
              <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b]">₹{remainingAmount.toLocaleString("en-IN")}</span>
            </li>
          </ul>
        </div>
      )}
    </div>
  );

  return (
    <div className="booking-page bg-[#fbf9f5] min-h-screen flex flex-col text-[#1e252b]" data-node-id="538:3876">
      {/* 1. SHARED FLOATING PILL NAVBAR (Matching Figma node 538:677 / Home Page style & position) */}
      <Navbar />

      {/* 2. MAIN BOOKING SECTION (Matching Figma node 538:3876 / Desktop - 2 & Desktop - 3) */}
      <main className="gvk-container flex-1 w-full pt-[80px] sm:pt-[92px] lg:pt-[104px] pb-[108px] sm:pb-[80px]">
        {(bookingStep === 1 || bookingStep === 2) && (
          /* White Card Container for Step 1 & Step 2 */
          <div className="bg-white border border-[#e8e4db] rounded-[4px] p-[16px] sm:p-[32px] lg:p-[48px] shadow-sm">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-[36px] lg:gap-[48px] items-start">
            
            {/* LEFT COLUMN: STEP 1 (FORM) OR STEP 2 (REVIEW) */}
            <div className="lg:col-span-7 flex flex-col">
              {bookingStep === 1 ? (
                /* STEP 1: PLAN YOUR GVK EXPERIENCE */
                <div>
                  <div className="mb-[28px] gvk-hero-anim-title">
                    <h1 className="font-['Lora:Medium'] font-medium text-[18px] text-[#1e252b] uppercase tracking-[0.03em] flex items-center gap-[10px]">
                      <span className="w-[26px] h-[26px] rounded-full border border-[#1e252b] inline-flex items-center justify-center text-[13px] font-normal shrink-0">
                        1
                      </span>
                      <span>PLAN YOUR GVK EXPERIENCE</span>
                    </h1>
                    <p className="font-['Lora:Regular'] font-normal text-[18px] text-[#5c6470] mt-[8px] leading-[1.6] gvk-hero-anim-desc">
                      Choose your experience, select your date, and review what's included before booking.
                    </p>
                  </div>

                  <form onSubmit={handleReviewDetails} className="flex flex-col gap-[18px]">
                    {/* FIELD 1: Choose Your Experience Dropdown */}
                    <div className="relative">
                      <label className="text-[14px] font-['Lora:Medium'] text-[#1e252b] mb-[6px] flex items-center gap-[6px]">
                        <Compass className="size-4 text-[#7c510a] shrink-0" />Choose Your Experience:
                      </label>
                      <button
                        type="button"
                        onClick={() => setDropdownOpen(!dropdownOpen)}
                        className="w-full flex items-center justify-between px-[16px] py-[13px] bg-[#fdfdfd] border border-[#d9dde3] rounded-[3px] text-left text-[14px] font-['Lora:Medium'] font-medium text-[#1e252b] hover:border-[#7c510a] focus:outline-none focus:border-[#7c510a] transition-colors"
                        aria-expanded={dropdownOpen}
                      >
                        <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b]">
                          {currentExperience.number} — {currentExperience.title}
                        </span>
                        <svg
                          className={`w-[18px] h-[18px] text-[#7c510a] transition-transform duration-200 ${
                            dropdownOpen ? "rotate-180" : ""
                          }`}
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                        </svg>
                      </button>

                      {/* Dropdown Menu */}
                      {dropdownOpen && (
                        <div className="absolute left-0 right-0 top-[102%] mt-[4px] bg-white border border-[#d9dde3] rounded-[4px] shadow-lg z-50 overflow-hidden divide-y divide-[#f0ede6]">
                          {Object.values(experiencesData).map((exp) => (
                            <button
                              key={exp.id}
                              type="button"
                              onClick={() => {
                                setSelectedExpKey(exp.id);
                                setDropdownOpen(false);
                                setGuestCount(Math.min(guestCount, exp.maxGuests));
                              }}
                              className={`w-full text-left px-[16px] py-[14px] flex items-center justify-between transition-colors ${
                                selectedExpKey === exp.id
                                  ? "bg-[#fbf9f5] text-[#7c510a]"
                                  : "hover:bg-[#faf8f3] text-[#1e252b]"
                              }`}
                            >
                              <div>
                                <p className="font-['Lora:Medium'] font-medium text-[14px]">
                                  {exp.number} — {exp.title}
                                </p>
                                <p className="font-['Lora:Regular'] font-normal text-[14px] text-[#5c6470] mt-[3px]">
                                  {exp.duration} • {exp.capacity}
                                </p>
                              </div>
                              <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#7c510a] whitespace-nowrap pl-[12px]">
                                ₹ {exp.price.toLocaleString("en-IN")}/{exp.priceUnit}
                              </span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* FIELD 2: Enter Your Date & Availability */}
                    <div ref={dateContainerRef} className="relative">
                      <label className="text-[14px] font-['Lora:Medium'] text-[#1e252b] mb-[6px] flex items-center gap-[6px]">
                        <Calendar className="size-4 text-[#7c510a] shrink-0" />Enter Your Date:
                      </label>

                      {/* Interactive Date Input Trigger */}
                      <button
                        type="button"
                        onClick={() => setCalendarOpen(!calendarOpen)}
                        className={`w-full px-[16px] py-[13px] bg-[#fdfdfd] border rounded-[3px] text-left text-[14px] flex items-center justify-between transition-colors cursor-pointer ${
                          calendarOpen
                            ? "border-[#7c510a] ring-1 ring-[#7c510a]"
                            : "border-[#d9dde3] hover:border-[#7c510a]"
                        }`}
                        aria-label="Select date and duration"
                        aria-expanded={calendarOpen}
                      >
                        <span
                          className={
                            selectedDate
                              ? "font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b]"
                              : "font-['Lora:Regular'] text-[14px] text-[#9ca3af]"
                          }
                        >
                          {selectedDate ? (
                            daysCount === 1 ? (
                              displayDateFormatted
                            ) : (
                              `${displayDateFormatted} to ${displayEndDateFormatted}`
                            )
                          ) : (
                            "dd-mm-yyyy"
                          )}
                        </span>
                        <div className="flex items-center gap-[8px] shrink-0">
                          {selectedDate && (
                            <span className="px-[8px] py-[2px] bg-[#faf5eb] border border-[#e8dfcb] text-[#7c510a] text-[12px] font-['Lora:Medium'] font-medium rounded-[2px]">
                              {daysCount} {daysCount === 1 ? "Day" : "Days"}
                            </span>
                          )}
                          <svg
                            className="w-[18px] h-[18px] text-[#1e252b]"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <rect x="3" y="4" width="18" height="18" rx="2" strokeWidth="1.5" />
                            <path d="M16 2v4M8 2v4M3 10h18" strokeWidth="1.5" strokeLinecap="round" />
                          </svg>
                        </div>
                      </button>

                      {/* Custom Luxury Calendar Dropdown */}
                      {calendarOpen && (
                        <div className="absolute left-0 top-full mt-[6px] z-50 w-full max-w-[calc(100vw-32px)] sm:w-[360px] bg-white border border-[#e8e4db] rounded-[4px] shadow-2xl p-[12px] sm:p-[16px] select-none animate-in fade-in zoom-in-95 duration-150">
                          {/* Top Section: Select Number of Days in Calendar */}
                          <div className="mb-[14px] pb-[12px] border-b border-[#f0ede6]">
                            <div className="flex items-center justify-between mb-[8px]">
                              <span className="text-[12px] font-['Lora:Medium'] font-medium text-[#1e252b] uppercase tracking-wide flex items-center gap-[5px]">
                                <Calendar className="size-3.5 text-[#7c510a] shrink-0 inline-block mr-1" /><span>Select No. of Days:</span>
                              </span>
                              {/* Days Stepper */}
                              <div className="flex items-center gap-[6px] bg-[#faf8f5] px-[8px] py-[3px] rounded-[3px] border border-[#e8dfcb]">
                                <button
                                  type="button"
                                  onClick={() => setDaysCount((prev) => Math.max(1, prev - 1))}
                                  disabled={daysCount <= 1}
                                  className="w-[20px] h-[20px] rounded-[2px] bg-white border border-[#cfc6b6] hover:border-[#7c510a] text-[#1e252b] disabled:opacity-25 disabled:cursor-not-allowed flex items-center justify-center font-bold text-[13px] cursor-pointer"
                                  aria-label="Decrease days"
                                >
                                  −
                                </button>
                                <span className="font-['Lora:Medium'] font-medium text-[13px] text-[#7c510a] min-w-[50px] text-center">
                                  {daysCount} {daysCount === 1 ? "Day" : "Days"}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => setDaysCount((prev) => Math.min(30, prev + 1))}
                                  className="w-[20px] h-[20px] rounded-[2px] bg-white border border-[#cfc6b6] hover:border-[#7c510a] text-[#1e252b] flex items-center justify-center font-bold text-[13px] cursor-pointer"
                                  aria-label="Increase days"
                                >
                                  +
                                </button>
                              </div>
                            </div>

                            {/* Quick Day Chips */}
                            <div className="flex items-center gap-[5px] flex-wrap">
                              {[1, 2, 3, 4, 5, 7].map((num) => (
                                <button
                                  key={num}
                                  type="button"
                                  onClick={() => handleSetDays(num)}
                                  className={`px-[9px] py-[4px] rounded-[3px] text-[12px] font-['Lora:Medium'] transition-all cursor-pointer ${
                                    daysCount === num
                                      ? "bg-[#7c510a] text-white shadow-xs font-semibold"
                                      : "bg-[#faf8f5] border border-[#e8dfcb] text-[#5c6470] hover:text-[#7c510a] hover:border-[#7c510a]"
                                  }`}
                                >
                                  {num} {num === 1 ? "Day" : "Days"}
                                </button>
                              ))}
                            </div>
                          </div>

                          {/* Calendar Month & Year Navigation Header with Month & Year Selectors */}
                          <div className="flex items-center justify-between gap-[6px] mb-[12px]">
                            <button
                              type="button"
                              onClick={handlePrevMonth}
                              disabled={calendarView.year === currentYear && calendarView.month <= currentMonth}
                              className="w-[30px] h-[30px] rounded-[3px] flex items-center justify-center text-[#1e252b] hover:bg-[#f5f2eb] disabled:opacity-25 disabled:cursor-not-allowed transition-colors cursor-pointer text-[18px] shrink-0"
                              aria-label="Previous Month"
                            >
                              ‹
                            </button>

                            {/* Month & Year Select Dropdowns */}
                            <div className="flex items-center gap-[6px] flex-1 justify-center min-w-0">
                              {/* Month Selector */}
                              <div className="relative min-w-0">
                                <select
                                  value={calendarView.month}
                                  onChange={(e) =>
                                    setCalendarView((prev) => ({ ...prev, month: parseInt(e.target.value, 10) }))
                                  }
                                  className="bg-[#faf8f5] hover:bg-[#f3efe6] border border-[#d9dde3] hover:border-[#7c510a] rounded-[3px] px-[8px] sm:px-[10px] py-[5px] font-['Lora:Medium'] font-medium text-[12px] sm:text-[13px] text-[#1e252b] max-w-[125px] sm:max-w-none focus:border-[#7c510a] focus:ring-1 focus:ring-[#7c510a] focus:outline-none cursor-pointer transition-colors"
                                  aria-label="Select month"
                                >
                                  {monthNames.map((name, idx) => (
                                    <option
                                      key={name}
                                      value={idx}
                                      disabled={calendarView.year === currentYear && idx < currentMonth}
                                    >
                                      {name}
                                    </option>
                                  ))}
                                </select>
                              </div>

                              {/* Year Selector */}
                              <div className="relative shrink-0">
                                <select
                                  value={calendarView.year}
                                  onChange={(e) => {
                                    const newYear = parseInt(e.target.value, 10);
                                    setCalendarView((prev) => {
                                      const newMonth =
                                        newYear === currentYear && prev.month < currentMonth ? currentMonth : prev.month;
                                      return { year: newYear, month: newMonth };
                                    });
                                  }}
                                  className="bg-[#faf8f5] hover:bg-[#f3efe6] border border-[#d9dde3] hover:border-[#7c510a] rounded-[3px] px-[8px] sm:px-[10px] py-[5px] font-['Lora:Medium'] font-medium text-[12px] sm:text-[13px] text-[#1e252b] focus:border-[#7c510a] focus:ring-1 focus:ring-[#7c510a] focus:outline-none cursor-pointer transition-colors"
                                  aria-label="Select year"
                                >
                                  {availableYears.map((yr) => (
                                    <option key={yr} value={yr}>
                                      {yr}
                                    </option>
                                  ))}
                                </select>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={handleNextMonth}
                              className="w-[30px] h-[30px] rounded-[3px] flex items-center justify-center text-[#1e252b] hover:bg-[#f5f2eb] transition-colors cursor-pointer text-[18px] shrink-0"
                              aria-label="Next Month"
                            >
                              ›
                            </button>
                          </div>

                          {/* Day-of-week headers */}
                          <div className="grid grid-cols-7 gap-[2px] mb-[6px] text-center">
                            {dayLabels.map((lbl) => (
                              <div
                                key={lbl}
                                className="text-[11px] font-['Lora:Medium'] text-[#7c510a] uppercase tracking-wider py-[2px]"
                              >
                                {lbl}
                              </div>
                            ))}
                          </div>

                          {/* Days grid with full range styling */}
                          <div className="grid grid-cols-7 gap-y-[3px] gap-x-0">
                            {calendarDays.map((d, idx) => {
                              if (!d.isCurrentMonth) {
                                return (
                                  <div
                                    key={`prev-${idx}`}
                                    className="h-[34px] flex items-center justify-center text-[12px] font-['Lora:Regular'] text-[#e5e7eb] cursor-default"
                                  >
                                    {d.dayNumber}
                                  </div>
                                );
                              }
                              return (
                                <button
                                  key={d.dateKey}
                                  type="button"
                                  disabled={d.isPast}
                                  onClick={() => handleSelectDay(d.dateKey)}
                                  title={
                                    d.isUnavailable
                                      ? "Unavailable"
                                      : d.isPast
                                      ? "Past date"
                                      : "Available"
                                  }
                                  className={`h-[34px] w-full flex items-center justify-center text-[13px] font-['Lora:Regular'] transition-all ${
                                    d.isPast
                                      ? "text-[#d1d5db] cursor-not-allowed"
                                      : d.isStart && d.isEnd
                                      ? d.isUnavailable
                                        ? "bg-[#b91c1c] text-white font-semibold rounded-[3px] shadow-sm cursor-pointer"
                                        : "bg-[#1e252b] text-white font-semibold rounded-[3px] shadow-sm cursor-pointer"
                                      : d.isStart
                                      ? "bg-[#1e252b] text-white font-semibold rounded-l-[3px] rounded-r-none shadow-sm cursor-pointer"
                                      : d.isEnd
                                      ? "bg-[#1e252b] text-white font-semibold rounded-r-[3px] rounded-l-none shadow-sm cursor-pointer"
                                      : d.inRange
                                      ? d.isUnavailable
                                        ? "bg-[#fee2e2] text-[#b91c1c] font-medium border-y border-[#fecaca] rounded-none cursor-pointer"
                                        : "bg-[#faf5eb] text-[#7c510a] font-medium border-y border-[#e8dfcb] rounded-none cursor-pointer"
                                      : d.isUnavailable
                                      ? "bg-[#fef2f2] text-[#b91c1c] line-through hover:bg-[#fee2e2] cursor-pointer rounded-[3px]"
                                      : d.isToday
                                      ? "border border-[#7c510a] text-[#7c510a] font-medium hover:bg-[#7c510a]/10 cursor-pointer rounded-[3px]"
                                      : "text-[#1e252b] hover:bg-[#7c510a]/10 hover:text-[#7c510a] cursor-pointer rounded-[3px]"
                                  }`}
                                >
                                  {d.dayNumber}
                                </button>
                              );
                            })}
                          </div>

                          {/* Footer with Selected Summary & Action Buttons */}
                          <div className="pt-[10px] mt-[10px] border-t border-[#f0ede6] flex flex-col gap-[8px]">
                            {selectedDate && (
                              <div className="flex items-center justify-between text-[12px] font-['Lora:Regular'] bg-[#faf8f5] p-[8px] rounded-[3px] border border-[#f0ede6]">
                                <span className="text-[#5c6470]">Dates:</span>
                                <span className="font-['Lora:Medium'] font-medium text-[#1e252b]">
                                  {daysCount === 1 ? displayDateFormatted : `${displayDateFormatted} → ${displayEndDateFormatted}`}
                                </span>
                                <span className="font-['Lora:Medium'] font-medium text-[#7c510a] bg-[#faf5eb] px-[6px] py-[1px] rounded border border-[#e8dfcb]">
                                  {daysCount} {daysCount === 1 ? "Day" : "Days"}
                                </span>
                              </div>
                            )}

                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-[8px]">
                                <button
                                  type="button"
                                  onClick={() => {
                                    const now = new Date();
                                    const todayKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
                                    setSelectedDate(todayKey);
                                    setDaysCount(1);
                                  }}
                                  className="text-[12px] font-['Lora:Medium'] text-[#7c510a] hover:underline cursor-pointer"
                                >
                                  Today
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    const tomorrow = new Date();
                                    tomorrow.setDate(tomorrow.getDate() + 1);
                                    const tomorrowKey = `${tomorrow.getFullYear()}-${String(tomorrow.getMonth() + 1).padStart(2, "0")}-${String(tomorrow.getDate()).padStart(2, "0")}`;
                                    setSelectedDate(tomorrowKey);
                                    setDaysCount(1);
                                  }}
                                  className="text-[12px] font-['Lora:Medium'] text-[#7c510a] hover:underline cursor-pointer"
                                >
                                  Tomorrow
                                </button>
                                {selectedDate && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setSelectedDate("");
                                      setDaysCount(1);
                                    }}
                                    className="text-[12px] font-['Lora:Medium'] text-[#5c6470] hover:text-[#b91c1c] cursor-pointer"
                                  >
                                    Clear
                                  </button>
                                )}
                              </div>

                              <button
                                type="button"
                                onClick={() => setCalendarOpen(false)}
                                className="px-[14px] py-[6px] bg-[#20242b] hover:bg-[#7c510a] text-white text-[12px] font-['Lora:Medium'] font-medium rounded-[3px] transition-colors cursor-pointer"
                              >
                                {selectedDate ? `SELECT ${daysCount} ${daysCount === 1 ? "DAY" : "DAYS"} ✓` : "CLOSE"}
                              </button>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Availability status message */}
                      {selectedDate && (
                        <div className="mt-[10px]">
                          {isCheckingAvailability ? (
                            <p className="font-['Lora:Regular'] font-normal text-[13px] text-[#5c6470] flex items-center gap-[6px]">
                              <span>Checking live resort availability...</span>
                            </p>
                          ) : isDateAvailable === true ? (
                            <p className="font-['Lora:Regular'] font-normal text-[14px] text-[#1e252b] flex items-center gap-[6px]">
                              <span className="inline-block w-[14px] h-[14px] rounded-full bg-[#166534] text-white text-[10px] leading-[14px] text-center font-bold">
                                ✓
                              </span>
                              <span>
                                {daysCount === 1
                                  ? "GVK Resorts is available on your selected date."
                                  : `GVK Resorts is available for all ${daysCount} days of your stay.`}
                              </span>
                            </p>
                          ) : isDateAvailable === false ? (
                            <div
                              role="alert"
                              className="p-[14px] bg-[#fef2f2] border border-[#fecaca] rounded-[4px] flex flex-col gap-[10px]"
                            >
                              <div className="flex items-start gap-[8px]">
                                <span className="inline-block w-[16px] h-[16px] rounded-full bg-[#b91c1c] text-white text-[10px] leading-[16px] text-center font-bold shrink-0 mt-[2px]">
                                  ✕
                                </span>
                                <div>
                                  <p className="font-['Lora:SemiBold'] font-semibold text-[13px] tracking-[0.04em] text-[#991b1b] uppercase m-0">
                                    RESORT NOT AVAILABLE
                                  </p>
                                  <p className="font-['Lora:Regular'] text-[13px] text-[#7f1d1d] mt-[2px] m-0">
                                    The resort is not available on your selected date. Please choose another date.
                                  </p>
                                  {unavailableDatesList.length > 0 && (
                                    <p className="font-['Lora:Regular'] text-[12px] text-[#991b1b] mt-[4px] m-0">
                                      Unavailable date(s):{" "}
                                      {unavailableDatesList.map((u) => u.date).join(", ")}
                                    </p>
                                  )}
                                </div>
                              </div>
                              <div>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setForceUnavailable(false);
                                    setSelectedDate("");
                                    setDaysCount(1);
                                    setLiveDateAvailable(null);
                                    setUnavailableDatesList([]);
                                    setFormError("");
                                    setCalendarOpen(true);
                                  }}
                                  className="px-[14px] py-[8px] bg-[#20242b] hover:bg-[#7c510a] text-white font-['Lora:Medium'] text-[12px] tracking-[0.04em] uppercase rounded-[3px] transition-colors cursor-pointer"
                                >
                                  CHOOSE ANOTHER DATE
                                </button>
                              </div>
                            </div>
                          ) : null}
                        </div>
                      )}
                    </div>

                    {/* FIELD 3: Enter your full name */}
                    <div>
                      <label className="text-[14px] font-['Lora:Medium'] text-[#1e252b] mb-[6px] flex items-center gap-[6px]">
                        <User className="size-4 text-[#7c510a] shrink-0" />Enter your full name:
                      </label>
                      <input
                        type="text"
                        value={fullName}
                        onChange={(e) => {
                          setFullName(e.target.value);
                          if (formError) setFormError("");
                        }}
                        onBlur={() => setNameTouched(true)}
                        placeholder="e.g. Shiva Kumar"
                        className={`w-full px-[16px] py-[13px] bg-[#fdfdfd] border rounded-[3px] text-[14px] font-['Lora:Regular'] text-[#1e252b] placeholder-[#8c949f] transition-colors focus:outline-none ${
                          (nameTouched || fullName.trim().length > 0) && !isNameValid
                            ? "border-[#b91c1c] focus:border-[#b91c1c]"
                            : "border-[#d9dde3] hover:border-[#7c510a] focus:border-[#7c510a]"
                        }`}
                      />
                      {(nameTouched || fullName.trim().length > 0) && !isNameValid && (
                        <p className="text-[12px] font-['Lora:Regular'] text-[#b91c1c] mt-[4px]">
                          Please enter your full name (at least 2 characters)
                        </p>
                      )}
                    </div>

                    {/* FIELD 4: Enter your phone number */}
                    <div>
                      <label className="text-[14px] font-['Lora:Medium'] text-[#1e252b] mb-[6px] flex items-center gap-[6px]">
                        <Phone className="size-4 text-[#7c510a] shrink-0" />Enter your phone number:
                      </label>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => {
                          const val = e.target.value;
                          if (/^[0-9+\s\-()]*$/.test(val)) {
                            setPhone(val);
                            if (formError) setFormError("");
                          }
                        }}
                        onBlur={() => setPhoneTouched(true)}
                        maxLength={16}
                        placeholder="+91 XXXXXXXXXX"
                        className={`w-full px-[16px] py-[13px] bg-[#fdfdfd] border rounded-[3px] text-[14px] font-['Lora:Regular'] text-[#1e252b] placeholder-[#8c949f] transition-colors focus:outline-none ${
                          (phoneTouched || phone.trim().length > 0) && !isPhoneComplete
                            ? "border-[#b91c1c] focus:border-[#b91c1c]"
                            : "border-[#d9dde3] hover:border-[#7c510a] focus:border-[#7c510a]"
                        }`}
                      />
                      {(phoneTouched || phone.trim().length > 0) && !isPhoneComplete && (
                        <p className="text-[12px] font-['Lora:Regular'] text-[#b91c1c] mt-[4px]">
                          {phoneError || "Please enter a valid 10-digit mobile number."}
                        </p>
                      )}
                    </div>

                    {/* FIELD 5: Enter your email address */}
                    <div>
                      <label className="text-[14px] font-['Lora:Medium'] text-[#1e252b] mb-[6px] flex items-center gap-[6px]">
                        <Mail className="size-4 text-[#7c510a] shrink-0" />Enter your email address:
                      </label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (formError) setFormError("");
                        }}
                        onBlur={() => setEmailTouched(true)}
                        placeholder="e.g. example@email.com"
                        className={`w-full px-[16px] py-[13px] bg-[#fdfdfd] border rounded-[3px] text-[14px] font-['Lora:Regular'] text-[#1e252b] placeholder-[#8c949f] transition-colors focus:outline-none ${
                          (emailTouched || email.trim().length > 0) && !isEmailValid
                            ? "border-[#b91c1c] focus:border-[#b91c1c]"
                            : "border-[#d9dde3] hover:border-[#7c510a] focus:border-[#7c510a]"
                        }`}
                      />
                      {(emailTouched || email.trim().length > 0) && !isEmailValid && (
                        <p className="text-[12px] font-['Lora:Regular'] text-[#b91c1c] mt-[4px]">
                          {emailError || "Please enter a valid email address (e.g. example@email.com)"}
                        </p>
                      )}
                    </div>

                    {/* FIELD 6: Select number of guests */}
                    <div>
                      <div className="flex items-center justify-between mb-[6px]">
                        <label className="text-[14px] font-['Lora:Medium'] text-[#1e252b] flex items-center gap-[6px]">
                          <Users className="size-4 text-[#7c510a] shrink-0" />Select number of guests
                        </label>
                        <span className="text-[12px] font-['Lora:Regular'] text-[#8c949f]">
                          (Max {currentExperience.maxGuests} guests)
                        </span>
                      </div>
                      <div
                        onClick={(e) => {
                          if (
                            (e.target as HTMLElement).tagName !== "BUTTON" &&
                            (e.target as HTMLElement).tagName !== "INPUT"
                          ) {
                            guestInputRef.current?.focus();
                            guestInputRef.current?.select();
                          }
                        }}
                        className="w-full flex items-center justify-between px-[16px] py-[8px] sm:py-[9px] bg-[#fdfdfd] border border-[#d9dde3] hover:border-[#7c510a] focus-within:border-[#7c510a] focus-within:ring-1 focus-within:ring-[#7c510a]/20 rounded-[3px] transition-all cursor-pointer"
                      >
                        <div className="flex items-center gap-[6px] select-none">
                          <span className="font-['Lora:Regular'] text-[14px] text-[#4f5661]">
                            {guestCount} {guestCount === 1 ? "Guest" : "Guests"}
                          </span>
                        </div>
                        <div className="flex items-center gap-[8px] sm:gap-[10px]">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDecrementGuests();
                            }}
                            disabled={guestCount <= 1}
                            className="w-[30px] h-[30px] rounded-full border border-[#cfc6b6] flex items-center justify-center text-[16px] text-[#1e252b] hover:border-[#7c510a] hover:text-[#7c510a] hover:bg-[#faf5eb] disabled:opacity-30 disabled:hover:border-[#cfc6b6] disabled:hover:text-[#1e252b] disabled:hover:bg-transparent transition-all cursor-pointer disabled:cursor-not-allowed"
                            aria-label="Decrease guest count"
                          >
                            −
                          </button>
                          <input
                            ref={guestInputRef}
                            type="text"
                            inputMode="numeric"
                            pattern="[0-9]*"
                            value={guestInputStr}
                            onChange={handleGuestInputChange}
                            onBlur={handleGuestInputBlur}
                            onKeyDown={handleGuestInputKeyDown}
                            onFocus={(e) => e.target.select()}
                            className="w-[48px] h-[32px] text-center font-['Lora:SemiBold'] text-[15px] text-[#1e252b] bg-white border border-[#cfc6b6] hover:border-[#7c510a] focus:border-[#7c510a] focus:ring-1 focus:ring-[#7c510a] rounded-[3px] transition-all cursor-text outline-none select-all shadow-xs"
                            aria-label="Number of guests"
                            title="Click to enter number of guests manually"
                          />
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleIncrementGuests();
                            }}
                            disabled={guestCount >= currentExperience.maxGuests}
                            className="w-[30px] h-[30px] rounded-full border border-[#cfc6b6] flex items-center justify-center text-[16px] text-[#1e252b] hover:border-[#7c510a] hover:text-[#7c510a] hover:bg-[#faf5eb] disabled:opacity-30 disabled:hover:border-[#cfc6b6] disabled:hover:text-[#1e252b] disabled:hover:bg-transparent transition-all cursor-pointer disabled:cursor-not-allowed"
                            aria-label="Increase guest count"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </div>

                    {formError && (
                      <p className="text-[13px] font-['Lora:Regular'] text-[#b91c1c] bg-[#fef2f2] border border-[#fecaca] p-[10px] rounded-[3px]">
                        {formError}
                      </p>
                    )}

                    {/* Submit Button: REVIEW DETAILS → (Enabled only when validations pass) */}
                    <div className="pt-[12px] flex justify-center sm:justify-start">
                      <button
                        type="submit"
                        disabled={!isFormValid}
                        className="bg-[#20242b] hover:bg-[#7c510a] text-white px-[36px] py-[14px] rounded-[3px] font-['Lora:Medium'] font-medium text-[14px] uppercase tracking-wide transition-all duration-300 shadow-sm hover:shadow-md cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-[#20242b] disabled:hover:shadow-none"
                      >
                        REVIEW DETAILS →
                      </button>
                    </div>
                  </form>
                </div>
              ) : (
                /* STEP 2: REVIEW YOUR BOOKING */
                <div>
                  <div className="mb-[28px]">
                    <h1 className="font-['Lora:Medium'] font-medium text-[18px] text-[#1e252b] uppercase tracking-[0.03em] flex items-center gap-[10px]">
                      <span className="w-[26px] h-[26px] rounded-full border border-[#1e252b] inline-flex items-center justify-center text-[13px] font-normal shrink-0">
                        2
                      </span>
                      <span>REVIEW YOUR BOOKING</span>
                    </h1>
                    <p className="font-['Lora:Regular'] font-normal text-[18px] text-[#5c6470] mt-[8px] leading-[1.6]">
                      Check your booking details and total amount before payment.
                    </p>
                  </div>

                  <div className="flex flex-col gap-[28px]">
                    {/* SECTION 1: BOOKING DETAILS */}
                    <div className="border-b border-[#f0ede6] pb-[20px]">
                      <h2 className="font-['Lora:Medium'] font-medium text-[18px] text-[#1e252b] mb-[14px]">
                        1. BOOKING DETAILS
                      </h2>
                      <ul className="flex flex-col gap-[10px] text-[14px]">
                        <li className="flex items-baseline gap-[6px]">
                          <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b] shrink-0">• Experience:</span>
                          <span className="font-['Lora:Regular'] font-normal text-[14px] text-[#4f5661]">{currentExperience.displayTitle}</span>
                        </li>
                        <li className="flex items-baseline gap-[6px]">
                          <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b] shrink-0">• Dates:</span>
                          <span className="font-['Lora:Regular'] font-normal text-[14px] text-[#4f5661]">{formattedDateRange || formattedDate}</span>
                        </li>
                        <li className="flex items-baseline gap-[6px]">
                          <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b] shrink-0">• Planning For:</span>
                          <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#7c510a]">{daysCount} {daysCount === 1 ? "Day" : "Days"}</span>
                        </li>
                        <li className="flex items-baseline gap-[6px]">
                          <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b] shrink-0">• Duration:</span>
                          <span className="font-['Lora:Regular'] font-normal text-[14px] text-[#4f5661]">
                            {daysCount > 1 ? `${daysCount} Days (${currentExperience.duration})` : currentExperience.duration}
                          </span>
                        </li>
                        <li className="flex items-baseline gap-[6px]">
                          <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b] shrink-0">• Number of Guests:</span>
                          <span className="font-['Lora:Regular'] font-normal text-[14px] text-[#4f5661]">{guestCount} Guests</span>
                        </li>
                      </ul>
                    </div>

                    {/* SECTION 2: GUEST DETAILS */}
                    <div className="border-b border-[#f0ede6] pb-[20px]">
                      <h2 className="font-['Lora:Medium'] font-medium text-[18px] text-[#1e252b] mb-[14px]">
                        2. GUEST DETAILS
                      </h2>
                      <ul className="flex flex-col gap-[10px] text-[14px]">
                        <li className="flex items-baseline gap-[6px]">
                          <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b] shrink-0">• Full Name:</span>
                          <span className="font-['Lora:Regular'] font-normal text-[14px] text-[#4f5661]">{fullName || "Shiva Designer"}</span>
                        </li>
                        <li className="flex items-baseline gap-[6px]">
                          <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b] shrink-0">• Phone Number:</span>
                          <span className="font-['Lora:Regular'] font-normal text-[14px] text-[#4f5661]">{phone || "6302848001"}</span>
                        </li>
                        <li className="flex items-baseline gap-[6px]">
                          <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b] shrink-0">• Email Address:</span>
                          <span className="font-['Lora:Regular'] font-normal text-[14px] text-[#4f5661]">{email || "shivadesignerr@gmail.com"}</span>
                        </li>
                      </ul>
                    </div>

                    {/* SECTION 3: PRICE SUMMARY */}
                    <div className="pb-[12px]">
                      <h2 className="font-['Lora:Medium'] font-medium text-[18px] text-[#1e252b] mb-[14px]">
                        3. PRICE SUMMARY
                      </h2>
                      <ul className="flex flex-col gap-[10px] text-[14px]">
                        <li className="flex items-center justify-between">
                          <span className="font-['Lora:Regular'] font-normal text-[14px] text-[#1e252b]">
                            • {currentExperience.displayTitle} {daysCount > 1 ? `(${daysCount} Days × ₹${currentExperience.price.toLocaleString("en-IN")})` : ""}
                          </span>
                          <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b]">₹{basePrice.toLocaleString("en-IN")}</span>
                        </li>
                        <li className="flex items-center justify-between pt-[10px] border-t border-[#f0ede6] text-[#1e252b]">
                          <span className="font-['Lora:Medium'] font-medium text-[14px]">• TOTAL</span>
                          <span className="font-['Lora:Medium'] font-medium text-[14px]">₹{finalTotal.toLocaleString("en-IN")}</span>
                        </li>
                      </ul>
                    </div>

                    {/* Action Buttons: EDIT BOOKING vs PROCEED TO PAYMENT */}
                    <div className="pt-[16px] flex flex-col sm:flex-row items-center gap-[14px]">
                      <button
                        type="button"
                        onClick={() => {
                          setBookingStep(1);
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }}
                        className="w-full sm:w-auto px-[28px] py-[13px] bg-white border border-[#1e252b] text-[#1e252b] font-['Lora:Medium'] font-medium text-[14px] rounded-[3px] hover:bg-[#fbf9f5] transition-colors cursor-pointer"
                      >
                        ← EDIT BOOKING
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setBookingStep(3);
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }}
                        className="w-full sm:w-auto px-[32px] py-[13px] bg-[#20242b] hover:bg-[#7c510a] text-white font-['Lora:Medium'] font-medium text-[14px] rounded-[3px] transition-all duration-300 shadow-sm hover:shadow-md cursor-pointer"
                      >
                        PROCEED TO PAYMENT →
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* RIGHT COLUMN: DYNAMIC EXPERIENCE DETAILS CARD */}
            <div className="lg:col-span-5 bg-[#ffffff] border border-[#e8e4db] rounded-[4px] p-[20px] sm:px-[22px] sm:py-[28px] flex flex-col justify-between">
              <div>
                <h2 className="font-['Lora:Medium'] font-medium text-[18px] text-[#1e252b] uppercase tracking-[0.03em] mb-[6px]">
                  {currentExperience.title}
                </h2>

                <div className="mb-[16px]">
                  <p className="font-['Lora:Medium'] font-medium text-[32px] text-[#7c510a] leading-none">
                    ₹ {basePrice.toLocaleString("en-IN")}{" "}
                    <span className="text-[18px] uppercase">
                      {daysCount > 1 ? `(${daysCount} DAYS)` : `/${currentExperience.priceUnit}`}
                    </span>
                  </p>
                </div>

                <p className="font-['Lora:Regular'] font-normal text-[14px] text-[#5c6470] leading-[1.65] mb-[24px]">
                  {currentExperience.description}
                </p>

                <h3 className="font-['Lora:Medium'] font-medium text-[18px] text-[#7c510a] uppercase tracking-[0.02em] mb-[12px]">
                  WHAT'S INCLUDED
                </h3>

                <ul className="flex flex-col gap-[9px] mb-[28px]">
                  {currentExperience.included.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-[10px] text-[14px] font-['Lora:Regular'] font-normal text-[#4f5661] leading-[1.45]">
                      <span className="text-[#7c510a] font-bold shrink-0 mt-[1px]">✓</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* 3 Detail Boxes at Bottom */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-[10px] sm:gap-[8px] pt-[20px] border-t border-[#f0ede6]">
                {/* Box 1: IDEAL FOR */}
                <div className="border border-[#7c510a] rounded-[2px] bg-[#f8f9fa] hover:bg-[#faf5eb] hover:border-[#5c3c07] hover:shadow-md hover:-translate-y-[4px] transition-all duration-300 ease-out py-[12px] px-[12px] sm:px-[6px] text-center flex flex-col items-center justify-center sm:min-h-[92px] cursor-pointer group">
                  <p className="font-['Lora:Medium'] font-medium text-[15px] sm:text-[18px] text-[#7c510a] group-hover:text-[#5c3c07] uppercase tracking-[0.02em] mb-[4px] leading-tight transition-colors duration-300">
                    IDEAL FOR
                  </p>
                  <p className="font-['Lora:Regular'] font-normal text-[14px] text-[#1e252b] group-hover:text-[#000000] leading-[1.3] text-center transition-colors duration-300">
                    <span className="inline sm:block">{currentExperience.idealForLine1}</span>{" "}
                    <span className="inline sm:block">{currentExperience.idealForLine2}</span>
                  </p>
                </div>

                {/* Box 2: DURATION */}
                <div className="border border-[#7c510a] rounded-[2px] bg-[#f8f9fa] hover:bg-[#faf5eb] hover:border-[#5c3c07] hover:shadow-md hover:-translate-y-[4px] transition-all duration-300 ease-out py-[12px] px-[12px] sm:px-[6px] text-center flex flex-col items-center justify-center sm:min-h-[92px] cursor-pointer group">
                  <p className="font-['Lora:Medium'] font-medium text-[15px] sm:text-[18px] text-[#7c510a] group-hover:text-[#5c3c07] uppercase tracking-[0.02em] mb-[4px] sm:mb-[6px] leading-tight transition-colors duration-300">
                    DURATION
                  </p>
                  <p className="font-['Lora:Regular'] font-normal text-[14px] text-[#1e252b] group-hover:text-[#000000] leading-[1.3] transition-colors duration-300">
                    {daysCount > 1 ? `${daysCount} Days` : currentExperience.duration}
                  </p>
                </div>

                {/* Box 3: GUEST CAPACITY */}
                <div className="border border-[#7c510a] rounded-[2px] bg-[#f8f9fa] hover:bg-[#faf5eb] hover:border-[#5c3c07] hover:shadow-md hover:-translate-y-[4px] transition-all duration-300 ease-out py-[12px] px-[12px] sm:px-[6px] text-center flex flex-col items-center justify-center sm:min-h-[92px] cursor-pointer group">
                  <div className="mb-[4px]">
                    <p className="font-['Lora:Medium'] font-medium text-[15px] sm:text-[18px] text-[#7c510a] group-hover:text-[#5c3c07] uppercase tracking-[0.02em] leading-[1.15] sm:leading-[1.1] transition-colors duration-300">
                      <span className="inline sm:block">GUEST</span>{" "}
                      <span className="inline sm:block">CAPACITY</span>
                    </p>
                  </div>
                  <p className="font-['Lora:Regular'] font-normal text-[14px] text-[#1e252b] group-hover:text-[#000000] leading-[1.3] transition-colors duration-300">
                    {currentExperience.capacity}
                  </p>
                </div>
              </div>
            </div>

          </div>
        </div>
        )}

        {/* STEP 3: COMPLETE YOUR PAYMENT (Choose Full vs Advance) */}
        {bookingStep === 3 && (
          <div
            className="bg-white border border-[#e8e4db] rounded-[4px] p-[24px] sm:p-[40px] lg:p-[48px] shadow-sm animate-in fade-in duration-300"
            data-node-id="538:4220"
          >
            {/* Step 3 Heading & Subtitle */}
            <div className="mb-[32px]">
              <h1 className="font-['Lora:Medium'] font-medium text-[18px] text-[#1e252b] uppercase tracking-[0.03em] flex items-center gap-[10px]">
                <span className="w-[26px] h-[26px] rounded-full border border-[#1e252b] inline-flex items-center justify-center text-[13px] font-normal shrink-0">
                  3
                </span>
                <span>COMPLETE YOUR PAYMENT</span>
              </h1>
              <p className="font-['Lora:Regular'] font-normal text-[18px] text-[#5c6470] mt-[8px] leading-[1.6]">
                Review your Complete Details and choose your payment option to continue.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-[36px] lg:gap-[48px] items-start">
              {/* LEFT COLUMN: CHOOSE PAYMENT OPTION ONLY */}
              <div className="lg:col-span-7 flex flex-col">
                <div>
                  <h2 className="font-['Lora:Medium'] font-medium text-[18px] text-[#1e252b] uppercase tracking-[0.02em] mb-[14px]">
                    CHOOSE PAYMENT OPTION
                  </h2>
                  <div className="flex flex-col gap-[12px]">
                    {[
                      {
                        key: "full" as const,
                        title: `PAY FULL ₹${finalTotal.toLocaleString("en-IN")}`,
                        desc: "Pay the complete booking amount now.",
                      },
                      {
                        key: "advance" as const,
                        title: `PAY ADVANCE ₹${advanceAmount.toLocaleString("en-IN")}`,
                        desc: "Pay an advance now and the remaining amount later.",
                      },
                    ].map((opt) => {
                      const active = paymentOption === opt.key;
                      return (
                        <div
                          key={opt.key}
                          onClick={() => setPaymentOption(opt.key)}
                          className={`p-[16px] rounded-[3px] border flex items-center gap-[14px] cursor-pointer transition-all ${
                            active
                              ? "border-[#7c510a] bg-[#faf8f5] shadow-xs ring-1 ring-[#7c510a]"
                              : "border-[#d9dde3] bg-white hover:border-[#7c510a]"
                          }`}
                        >
                          <div className="shrink-0 flex items-center">
                            <div
                              className={`w-[18px] h-[18px] rounded-full border flex items-center justify-center transition-colors ${
                                active
                                  ? "border-[#7c510a] bg-[#7c510a]"
                                  : "border-[#cbd5e1] bg-white"
                              }`}
                            >
                              {active && <div className="w-[6px] h-[6px] rounded-full bg-white" />}
                            </div>
                          </div>
                          <div className="w-[34px] h-[34px] rounded-full bg-[#fbf5eb] border border-[#ecd9be] flex items-center justify-center shrink-0 text-[#7c510a] font-['Lora:Medium'] font-medium text-[14px]">
                            ₹
                          </div>
                          <div className="flex-1">
                            <p className="font-['Lora:Medium'] font-medium text-[18px] text-[#1e252b] uppercase tracking-wide">
                              {opt.title}
                            </p>
                            <p className="font-['Lora:Regular'] font-normal text-[14px] text-[#5c6470] mt-[2px]">
                              {opt.desc}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  {razorpayNotice && (
                    <div
                      role="status"
                      className="mt-[18px] p-[14px] sm:p-[16px] bg-[#faf5eb] border border-[#d6c2a1] border-l-4 border-l-[#7c510a] rounded-[6px] flex items-start gap-[12px] shadow-2xs"
                    >
                      <div className="w-[28px] h-[28px] rounded-full bg-[#7c510a] text-white flex items-center justify-center shrink-0 mt-[1px]">
                        <AlertCircle className="size-4" strokeWidth={2.2} />
                      </div>
                      <div className="min-w-0 font-sans">
                        <p className="text-[13.5px] font-semibold text-[#20242b] m-0 leading-[1.35]">
                          Checkout Closed — No Amount Charged
                        </p>
                        <p className="text-[13.5px] font-medium text-[#2c313a] m-0 mt-[3px] leading-[1.5]">
                          {razorpayNotice}
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* ACTION BUTTONS */}
                <div className="pt-[24px] mt-[28px] border-t border-[#f0ede6] flex flex-col sm:flex-row items-center gap-[12px] flex-wrap">
                  <button
                    type="button"
                    disabled={isRazorpayLoading || isCompletingBooking}
                    onClick={() => {
                      setRazorpayNotice("");
                      setBookingStep(2);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="w-full sm:w-auto px-[24px] py-[13px] bg-white border border-[#1e252b] text-[#1e252b] font-['Lora:Medium'] font-medium text-[14px] uppercase tracking-wide rounded-[3px] hover:bg-[#fbf9f5] disabled:opacity-60 transition-colors cursor-pointer text-center"
                  >
                    ← BACK TO REVIEW
                  </button>
                  <button
                    type="button"
                    disabled={isRazorpayLoading || isOrderCreating || isCompletingBooking}
                    onClick={() => {
                      setRazorpayNotice("");
                      if (gatewayConfig?.isConfigured !== false) {
                        void handleOpenRazorpayCheckout();
                      } else {
                        setBookingStep(4);
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }
                    }}
                    className="w-full sm:w-auto px-[32px] py-[13px] bg-[#20242b] hover:bg-[#7c510a] disabled:opacity-60 text-white font-['Lora:Medium'] font-medium text-[14px] uppercase tracking-wide rounded-[3px] transition-all duration-300 shadow-sm hover:shadow-md cursor-pointer text-center flex items-center justify-center gap-[8px]"
                  >
                    {isRazorpayLoading || isOrderCreating ? (
                      <>
                        <span className="animate-spin">⏳</span>
                        <span>OPENING RAZORPAY...</span>
                      </>
                    ) : isCompletingBooking ? (
                      <>
                        <span className="animate-spin">⏳</span>
                        <span>CONFIRMING BOOKING...</span>
                      </>
                    ) : (
                      <span>PAY ₹{payableAmount.toLocaleString("en-IN")} →</span>
                    )}
                  </button>
                </div>
              </div>

              {/* RIGHT COLUMN: COMPLETE DETAILS SUMMARY BOX */}
              {renderCompleteDetailsSummary()}
            </div>
          </div>
        )}

        {/* STEP 4: SELECT PAYMENT METHOD */}
        {bookingStep === 4 && (
          <div className="bg-white border border-[#e8e4db] rounded-[4px] p-[24px] sm:p-[40px] lg:p-[48px] shadow-sm animate-in fade-in duration-300">
            {/* Step 4 Heading & Subtitle */}
            <div className="mb-[32px]">
              <h1 className="font-['Lora:Medium'] font-medium text-[18px] text-[#1e252b] uppercase tracking-[0.03em] flex items-center gap-[10px]">
                <span className="w-[26px] h-[26px] rounded-full border border-[#1e252b] inline-flex items-center justify-center text-[13px] font-normal shrink-0">
                  4
                </span>
                <span>SELECT PAYMENT METHOD</span>
              </h1>
              <p className="font-['Lora:Regular'] font-normal text-[18px] text-[#5c6470] mt-[8px] leading-[1.6]">
                Choose a secure payment method to pay ₹{payableAmount.toLocaleString("en-IN")} (
                {paymentOption === "advance" ? "Advance Payment" : "Full Payment"}).
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-[36px] lg:gap-[48px] items-start">
              {/* LEFT COLUMN: PAYMENT METHODS */}
              <div className="lg:col-span-7 flex flex-col">
                <div>
                  <h2 className="font-['Lora:Medium'] font-medium text-[18px] text-[#1e252b] uppercase tracking-[0.02em] mb-[14px]">
                    PAYMENT METHODS:
                  </h2>
                  <div className="flex flex-col gap-[12px]">
                    {[
                      {
                        key: "upi" as const,
                        title: "UPI",
                        desc: "Pay using Google Pay, PhonePe, Paytm or another UPI app",
                        icon: (
                          <svg className="w-[20px] h-[20px]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <rect x="6" y="2" width="12" height="20" rx="2" strokeWidth="1.5" />
                            <circle cx="12" cy="18" r="1" fill="currentColor" />
                          </svg>
                        ),
                      },
                      {
                        key: "card" as const,
                        title: "Credit / Debit Card",
                        desc: "Visa, Mastercard and other supported cards",
                        icon: (
                          <svg className="w-[20px] h-[20px]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <rect x="2" y="5" width="20" height="14" rx="2" strokeWidth="1.5" />
                            <path d="M2 10h20M6 15h4" strokeWidth="1.5" strokeLinecap="round" />
                          </svg>
                        ),
                      },
                      {
                        key: "netbanking" as const,
                        title: "Net Banking",
                        desc: "Pay securely through your bank",
                        icon: (
                          <svg className="w-[20px] h-[20px]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path d="M3 21h18M3 10h18M5 10v11M9 10v11M15 10v11M19 10v11M12 3l9 7H3l9-7z" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        ),
                      },
                    ].map((method) => {
                      const active = paymentMethod === method.key;
                      return (
                        <div
                          key={method.key}
                          data-payment-method={method.key}
                          onClick={() => setPaymentMethod(method.key)}
                          className={`p-[16px] rounded-[3px] border flex items-center gap-[14px] cursor-pointer transition-all ${
                            active
                              ? "border-[#7c510a] bg-[#faf8f5] shadow-xs ring-1 ring-[#7c510a]"
                              : "border-[#d9dde3] bg-white hover:border-[#7c510a]"
                          }`}
                        >
                          <div className="shrink-0 flex items-center">
                            <div
                              className={`w-[18px] h-[18px] rounded-full border flex items-center justify-center transition-colors ${
                                active
                                  ? "border-[#7c510a] bg-[#7c510a]"
                                  : "border-[#cbd5e1] bg-white"
                              }`}
                            >
                              {active && <div className="w-[6px] h-[6px] rounded-full bg-white" />}
                            </div>
                          </div>
                          <div className="w-[34px] h-[34px] rounded-[3px] bg-[#fbf5eb] flex items-center justify-center shrink-0 text-[#7c510a]">
                            {method.icon}
                          </div>
                          <div className="flex-1">
                            <p className="font-['Lora:Medium'] font-medium text-[18px] text-[#1e252b]">
                              {method.title}
                            </p>
                            <p className="font-['Lora:Regular'] font-normal text-[14px] text-[#5c6470] mt-[2px]">
                              {method.desc}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* ACTION BUTTONS */}
                <div className="pt-[24px] mt-[28px] border-t border-[#f0ede6] flex flex-col sm:flex-row items-center gap-[12px] flex-wrap">
                  <button
                    type="button"
                    onClick={() => {
                      setBookingStep(3);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="w-full sm:w-auto px-[24px] py-[13px] bg-white border border-[#1e252b] text-[#1e252b] font-['Lora:Medium'] font-medium text-[14px] uppercase tracking-wide rounded-[3px] hover:bg-[#fbf9f5] transition-colors cursor-pointer text-center"
                  >
                    ← BACK TO PAYMENT OPTIONS
                  </button>
                  <button
                    type="button"
                    disabled={isOrderCreating}
                    onClick={handleProceedToSelectedGateway}
                    className="w-full sm:w-auto px-[32px] py-[13px] bg-[#20242b] hover:bg-[#7c510a] disabled:opacity-60 text-white font-['Lora:Medium'] font-medium text-[14px] uppercase tracking-wide rounded-[3px] transition-all duration-300 shadow-sm hover:shadow-md cursor-pointer text-center flex items-center justify-center gap-[8px]"
                  >
                    {isOrderCreating ? (
                      <>
                        <span className="animate-spin">⏳</span>
                        <span>CREATING SECURE ORDER...</span>
                      </>
                    ) : (
                      <span>CONTINUE TO PAY ₹{payableAmount.toLocaleString("en-IN")} →</span>
                    )}
                  </button>
                </div>
              </div>

              {/* RIGHT COLUMN: COMPLETE DETAILS SUMMARY BOX */}
              {renderCompleteDetailsSummary()}
            </div>
          </div>
        )}

        {/* STEP 5: PAYMENT GATEWAY (UPI with QR & Apps, Card with OTP, Net Banking with Account & OTP) */}
        {bookingStep === 5 && (
          <div className="bg-white border border-[#e8e4db] rounded-[4px] p-[24px] sm:p-[40px] lg:p-[48px] shadow-sm animate-in fade-in duration-300">
            
            {/* 5.A: UPI PAYMENT METHOD GATEWAY */}
            {paymentMethod === "upi" && (
              <div>
                <div className="mb-[32px]">
                  <h1 className="font-['Lora:Medium'] font-medium text-[18px] text-[#1e252b] uppercase tracking-[0.03em] flex items-center gap-[10px]">
                    <span className="w-[26px] h-[26px] rounded-full border border-[#1e252b] inline-flex items-center justify-center text-[13px] font-normal shrink-0">
                      5
                    </span>
                    <span>COMPLETE PAYMENT VIA UPI</span>
                  </h1>
                  <p className="font-['Lora:Regular'] font-normal text-[18px] text-[#5c6470] mt-[8px] leading-[1.6]">
                    Scan the QR code with any UPI app or select one of the UPI apps below to proceed.
                  </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-[36px] lg:gap-[48px] items-start">
                  {/* LEFT COLUMN: UPI QR CODE & APPS */}
                  <div className="lg:col-span-7 flex flex-col gap-[20px]">
                    {/* SECTION 1: QR CODE & PAYMENT DETAILS CARD */}
                    <div className="bg-[#fbf9f5] border border-[#e8e4db] rounded-[4px] p-[20px] sm:p-[26px]">
                      {/* Eyebrow and Security Badge Header */}
                      <div className="flex flex-wrap items-center justify-between gap-[8px] pb-[14px] mb-[18px] border-b border-[#e8e4db]">
                        <div className="inline-flex items-center gap-[6px] px-[12px] py-[4px] bg-[#faf5eb] border border-[#e8dfcb] rounded-full text-[14px] font-['Lora:Medium'] font-medium text-[#7c510a] uppercase tracking-wider">
                          <span>✦</span>
                          <span>SCAN &amp; PAY VIA ANY UPI APP</span>
                        </div>
                        <span className="text-[14px] font-['Lora:Medium'] font-medium text-[#5c6470] flex items-center gap-[5px]">
                          <span>🔒</span>
                          <span>NPCI Unified Payments Interface</span>
                        </span>
                      </div>

                      <div className="mb-[18px]">
                        <h2 className="font-['Lora:Medium'] font-medium text-[18px] text-[#1e252b]">
                          SCAN QR CODE WITH ANY UPI APP
                        </h2>
                        <p className="font-['Lora:Regular'] font-normal text-[14px] text-[#5c6470] mt-[4px] leading-[1.6]">
                          Open Google Pay, PhonePe, Paytm, BHIM, CRED or your mobile banking app to scan and pay.
                        </p>
                      </div>

                      {/* SIDE-BY-SIDE: QR CODE ON LEFT, DETAILS ON RIGHT */}
                      <div className="flex flex-col sm:flex-row items-center sm:items-stretch gap-[18px] sm:gap-[24px]">
                        {/* LEFT SIDE: COMPACT SCANNABLE QR CODE */}
                        <div className="shrink-0 p-[12px] bg-white rounded-[4px] border border-[#d9dde3] shadow-xs flex flex-col items-center justify-center text-center">
                          {upiQrDataUrl ? (
                            <img
                              src={upiQrDataUrl}
                              alt="Real UPI Payment QR Code"
                              className="w-[140px] h-[140px] sm:w-[155px] sm:h-[155px] object-contain"
                            />
                          ) : (
                            <div className="w-[140px] h-[140px] sm:w-[155px] sm:h-[155px] flex flex-col items-center justify-center bg-[#fdfdfd] text-[#7c510a] font-['Lora:Medium'] text-[14px]">
                              <span className="animate-spin text-[22px] mb-2">⏳</span>
                              <span>Generating QR...</span>
                            </div>
                          )}
                          <span className="mt-[8px] text-[14px] font-['Lora:Medium'] font-medium text-[#7c510a] uppercase tracking-wider">
                            Bharat UPI • NPCI
                          </span>
                        </div>

                        {/* RIGHT SIDE: AMOUNT, PAYEE, UPI ID & DETAILS */}
                        <div className="flex-1 w-full bg-white border border-[#e8e4db] rounded-[4px] p-[16px] sm:p-[18px] flex flex-col justify-between gap-[10px]">
                          <div className="flex flex-col gap-[9px]">
                            {/* Payable Amount */}
                            <div className="flex items-baseline justify-between pb-[10px] border-b border-[#f0ede6]">
                              <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#5c6470] uppercase tracking-wide">
                                Payable Amount:
                              </span>
                              <span className="font-['Lora:Medium'] font-medium text-[18px] text-[#7c510a]">
                                ₹{payableAmount.toLocaleString("en-IN")}
                              </span>
                            </div>

                            {/* Verified Payee */}
                            <div className="flex items-center justify-between text-[14px] pt-[2px]">
                              <span className="font-['Lora:Medium'] font-medium text-[#5c6470]">Verified Payee:</span>
                              <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b] text-right flex items-center gap-[4px]">
                                <span>{gatewayConfig?.merchantName || "REGULA SHIVA"}</span>
                                <span className="text-[#166534]">✓</span>
                              </span>
                            </div>

                            {/* Resort UPI ID with Copy Button */}
                            <div className="flex flex-wrap items-center justify-between gap-[6px] text-[14px] pt-[2px]">
                              <span className="font-['Lora:Medium'] font-medium text-[#5c6470]">Resort UPI ID:</span>
                              <div className="flex items-center gap-[6px]">
                                <span className="font-mono font-medium text-[14px] text-[#1e252b]">
                                  {gatewayConfig?.upiVpa || "6302848001@ybl"}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    navigator.clipboard.writeText(gatewayConfig?.upiVpa || "6302848001@ybl");
                                    setUpiCopied(true);
                                    setTimeout(() => setUpiCopied(false), 2000);
                                  }}
                                  className="px-[8px] py-[2px] bg-[#fbf9f5] border border-[#cfc6b6] hover:border-[#7c510a] text-[#7c510a] text-[14px] font-['Lora:Medium'] font-medium rounded-[2px] transition-colors cursor-pointer"
                                >
                                  {upiCopied ? "✓ COPIED" : "COPY"}
                                </button>
                              </div>
                            </div>
                          </div>

                          {/* Countdown timer & Active Status */}
                          <div className="pt-[10px] border-t border-[#f0ede6] flex items-center justify-between text-[14px] font-['Lora:Regular'] text-[#5c6470]">
                            <span className="flex items-center gap-[5px]">
                              <span>⏳</span>
                              <span>QR expires in <strong className="font-mono text-[#1e252b]">0{Math.floor(upiTimerSeconds / 60)}:{(upiTimerSeconds % 60).toString().padStart(2, "0")}</strong></span>
                            </span>
                            <span className="text-[#166534] font-['Lora:Medium'] font-medium text-[14px] bg-[#dcfce7] border border-[#bbf7d0] px-[7px] py-[1px] rounded-[2px]">
                              Active
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* SECTION 2: DIVIDER OR CONTINUE WITH UPI APPS */}
                    <div className="relative flex py-[4px] items-center">
                      <div className="flex-grow border-t border-[#e8e4db]"></div>
                      <span className="flex-shrink mx-[16px] text-[14px] font-['Lora:Medium'] font-medium uppercase tracking-widest text-[#7c510a]">
                        OR CONTINUE WITH UPI APPS
                      </span>
                      <div className="flex-grow border-t border-[#e8e4db]"></div>
                    </div>

                    {/* SECTION 3: COMPACT UPI APPS (Small buttons) */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-[10px]">
                      {/* 1. PhonePe */}
                      <button
                        type="button"
                        onClick={() => handleUpiAppSelect("phonepe")}
                        className="py-[11px] px-[14px] bg-white border border-[#d9dde3] hover:border-[#5f259f] hover:bg-[#faf5ff] rounded-[3px] flex items-center justify-center gap-[8px] transition-all cursor-pointer group"
                      >
                        <span className="w-[24px] h-[24px] rounded-full bg-[#5f259f] text-white flex items-center justify-center font-bold text-[12px] shrink-0">
                          पे
                        </span>
                        <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b] group-hover:text-[#5f259f] transition-colors">
                          PhonePe
                        </span>
                      </button>

                      {/* 2. Google Pay */}
                      <button
                        type="button"
                        onClick={() => handleUpiAppSelect("gpay")}
                        className="py-[11px] px-[14px] bg-white border border-[#d9dde3] hover:border-[#4285F4] hover:bg-[#f0f7ff] rounded-[3px] flex items-center justify-center gap-[8px] transition-all cursor-pointer group"
                      >
                        <svg className="w-[20px] h-[20px] shrink-0" viewBox="0 0 24 24">
                          <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"/>
                          <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"/>
                          <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.98 0 12s.45 3.82 1.25 5.42l4.03-3.15z"/>
                          <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"/>
                        </svg>
                        <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b] group-hover:text-[#4285F4] transition-colors">
                          Google Pay
                        </span>
                      </button>

                      {/* 3. Paytm */}
                      <button
                        type="button"
                        onClick={() => handleUpiAppSelect("paytm")}
                        aria-label="Paytm"
                        className="py-[11px] px-[14px] bg-white border border-[#d9dde3] hover:border-[#002970] hover:bg-[#f0f8ff] rounded-[3px] flex items-center justify-center gap-[8px] transition-all cursor-pointer group"
                      >
                        <svg className="w-[62px] h-[22px] shrink-0" viewBox="0 7.8 24 8.5" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path fill="#002970" d="M.232 9.4A.234.234 0 0 0 0 9.636v5.924c0 .132.096.238.216.241h1.09c.13 0 .237-.107.237-.24l.004-1.658H2.57c.857 0 1.453-.605 1.453-1.481v-1.538c0-.877-.596-1.484-1.453-1.484zm9.032 0a.24.24 0 0 0-.237.241v2.47c0 .94.657 1.608 1.579 1.608h.675s.016 0 .037.004a.253.253 0 0 1 .222.253c0 .13-.096.235-.219.251l-.018.004l-.303.006H9.739a.24.24 0 0 0-.236.24v1.09a.24.24 0 0 0 .236.242h1.75c.92 0 1.577-.669 1.577-1.608v-4.56a.24.24 0 0 0-.236-.24h-1.07a.24.24 0 0 0-.236.24c-.005.787 0 1.525 0 2.255a.253.253 0 0 1-.25.25h-.449a.253.253 0 0 1-.25-.255c.005-.754-.005-1.5-.005-2.25a.24.24 0 0 0-.236-.24zm-4.004.006a.23.23 0 0 0-.238.226v1.023c0 .132.113.24.252.24h1.413c.112.017.2.1.213.23v.14c-.013.124-.1.214-.207.224h-.7c-.93 0-1.594.63-1.594 1.515v1.269c0 .88.57 1.506 1.495 1.506h1.94c.348 0 .63-.27.63-.6v-4.136c0-1.004-.508-1.637-1.72-1.637zm-3.713 1.572h.678c.139 0 .25.115.25.256v.836a.253.253 0 0 1-.25.256h-.1q-.289.002-.578 0zm4.67 1.977h.445c.139 0 .252.108.252.24v.932a.2.2 0 0 1-.014.076a.25.25 0 0 1-.15.003h-.638c-.461 0-.756-.252-.756-.723v-.257c0-.142.106-.268.245-.268z" />
                          <path fill="#00BAF2" d="M15.85 8.167a.204.204 0 0 0-.04.004c-.68.19-.543 1.148-1.781 1.23h-.12a.2.2 0 0 0-.052.005h-.001a.24.24 0 0 0-.184.235v1.09c0 .134.106.241.237.241h.645v4.623c0 .132.104.238.233.238h1.058a.236.236 0 0 0 .233-.238v-4.623h.6c.13 0 .236-.107.236-.241v-1.09a.24.24 0 0 0-.236-.24h-.612V8.386a.22.22 0 0 0-.216-.22zm4.225 1.17c-.398 0-.762.15-1.042.395v-.124a.24.24 0 0 0-.234-.224h-1.07a.24.24 0 0 0-.236.242v5.92a.24.24 0 0 0 .236.242h1.07c.12 0 .217-.091.233-.209v-4.25a.393.393 0 0 1 .371-.408h.196a.4.4 0 0 1 .226.09a.4.4 0 0 1 .145.319v4.074l.004.155a.24.24 0 0 0 .237.241h1.07a.24.24 0 0 0 .235-.23l-.001-4.246c0-.14.062-.266.174-.34a.4.4 0 0 1 .196-.068h.198c.23.02.37.2.37.408c.005 1.396.004 2.8.004 4.224a.24.24 0 0 0 .237.241h1.07c.13 0 .236-.108.236-.241v-4.543c0-.31-.034-.442-.08-.577a1.6 1.6 0 0 0-1.51-1.09h-.015a1.58 1.58 0 0 0-1.152.5c-.291-.308-.7-.5-1.153-.5z" />
                        </svg>
                      </button>
                    </div>

                    {/* Back Button */}
                    <div className="pt-[16px] border-t border-[#f0ede6]">
                      <button
                        type="button"
                        onClick={() => {
                          setBookingStep(4);
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }}
                        className="px-[28px] py-[12px] bg-white border border-[#1e252b] text-[#1e252b] font-['Lora:Medium'] font-medium text-[14px] uppercase tracking-wide rounded-[3px] hover:bg-[#fbf9f5] transition-colors cursor-pointer"
                      >
                        ← BACK TO PAYMENT METHODS
                      </button>
                    </div>
                  </div>

                  {/* RIGHT COLUMN: COMPLETE DETAILS SUMMARY */}
                  <div className="lg:col-span-5 bg-white border border-[#e8e4db] rounded-[4px] p-[24px] sm:p-[28px] flex flex-col gap-[24px]">
                    {/* 1. BOOKING DETAILS */}
                    <div className="border-b border-[#f0ede6] pb-[20px]">
                      <h2 className="font-['Lora:Medium'] font-medium text-[18px] text-[#1e252b] mb-[14px]">
                        1. BOOKING DETAILS
                      </h2>
                      <ul className="flex flex-col gap-[10px] text-[14px]">
                        <li className="flex items-baseline gap-[6px]">
                          <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b] shrink-0">• Experience:</span>
                          <span className="font-['Lora:Regular'] font-normal text-[14px] text-[#4f5661]">{currentExperience.displayTitle}</span>
                        </li>
                        <li className="flex items-baseline gap-[6px]">
                          <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b] shrink-0">• Dates:</span>
                          <span className="font-['Lora:Regular'] font-normal text-[14px] text-[#4f5661]">{formattedDateRange || formattedDate}</span>
                        </li>
                        <li className="flex items-baseline gap-[6px]">
                          <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b] shrink-0">• Planning For:</span>
                          <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#7c510a]">{daysCount} {daysCount === 1 ? "Day" : "Days"}</span>
                        </li>
                        <li className="flex items-baseline gap-[6px]">
                          <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b] shrink-0">• Duration:</span>
                          <span className="font-['Lora:Regular'] font-normal text-[14px] text-[#4f5661]">
                            {daysCount > 1 ? `${daysCount} Days (${currentExperience.duration})` : currentExperience.duration}
                          </span>
                        </li>
                        <li className="flex items-baseline gap-[6px]">
                          <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b] shrink-0">• Number of Guests:</span>
                          <span className="font-['Lora:Regular'] font-normal text-[14px] text-[#4f5661]">{guestCount} Guests</span>
                        </li>
                      </ul>
                    </div>

                    {/* 2. GUEST DETAILS */}
                    <div className="border-b border-[#f0ede6] pb-[20px]">
                      <h2 className="font-['Lora:Medium'] font-medium text-[18px] text-[#1e252b] mb-[14px]">
                        2. GUEST DETAILS
                      </h2>
                      <ul className="flex flex-col gap-[10px] text-[14px]">
                        <li className="flex items-baseline gap-[6px]">
                          <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b] shrink-0">• Full Name:</span>
                          <span className="font-['Lora:Regular'] font-normal text-[14px] text-[#4f5661]">{fullName || "Shiva Designer"}</span>
                        </li>
                        <li className="flex items-baseline gap-[6px]">
                          <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b] shrink-0">• Phone Number:</span>
                          <span className="font-['Lora:Regular'] font-normal text-[14px] text-[#4f5661]">{phone || "6302848001"}</span>
                        </li>
                        <li className="flex items-baseline gap-[6px]">
                          <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b] shrink-0">• Email Address:</span>
                          <span className="font-['Lora:Regular'] font-normal text-[14px] text-[#4f5661]">{email || "shivadesignerr@gmail.com"}</span>
                        </li>
                      </ul>
                    </div>

                    {/* 3. PRICE SUMMARY */}
                    <div className={paymentOption === "advance" ? "border-b border-[#f0ede6] pb-[20px]" : "pb-[4px]"}>
                      <h2 className="font-['Lora:Medium'] font-medium text-[18px] text-[#1e252b] mb-[14px]">
                        3. PRICE SUMMARY
                      </h2>
                      <ul className="flex flex-col gap-[10px] text-[14px]">
                        <li className="flex items-center justify-between">
                          <span className="font-['Lora:Regular'] font-normal text-[14px] text-[#1e252b]">
                            • {currentExperience.displayTitle} {daysCount > 1 ? `(${daysCount} Days × ₹${currentExperience.price.toLocaleString("en-IN")})` : ""}
                          </span>
                          <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b]">₹{basePrice.toLocaleString("en-IN")}</span>
                        </li>
                        <li className="flex items-center justify-between pt-[10px] border-t border-[#f0ede6] text-[#1e252b]">
                          <span className="font-['Lora:Medium'] font-medium text-[14px]">• TOTAL</span>
                          <span className="font-['Lora:Medium'] font-medium text-[14px]">₹{finalTotal.toLocaleString("en-IN")}</span>
                        </li>
                      </ul>
                    </div>

                    {/* 4. PAYMENT SUMMARY (If advance chosen) */}
                    {paymentOption === "advance" && (
                      <div className="pb-[4px]">
                        <h2 className="font-['Lora:Medium'] font-medium text-[18px] text-[#1e252b] mb-[14px]">
                          4. PAYMENT SUMMARY
                        </h2>
                        <ul className="flex flex-col gap-[10px] text-[14px]">
                          <li className="flex items-center justify-between">
                            <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b]">• Paying Now:</span>
                            <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b]">₹{advanceAmount.toLocaleString("en-IN")}</span>
                          </li>
                          <li className="flex items-center justify-between">
                            <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b]">• Remaining Amount:</span>
                            <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b]">₹{remainingAmount.toLocaleString("en-IN")}</span>
                          </li>
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* 4.B: CREDIT / DEBIT CARD METHOD GATEWAY (Details -> OTP -> Confirmation) */}
            {paymentMethod === "card" && (
              <div>
                {/* SUB-PHASE 1: ENTER CARD DETAILS */}
                {cardStage === "details" && (
                  <div>
                    <div className="mb-[32px]">
                      <h1 className="font-['Lora:Medium'] font-medium text-[18px] text-[#1e252b] uppercase tracking-[0.03em] flex items-center gap-[10px]">
                        <span className="w-[26px] h-[26px] rounded-full border border-[#1e252b] inline-flex items-center justify-center text-[13px] font-normal shrink-0">
                          5
                        </span>
                        <span>ENTER CARD DETAILS</span>
                      </h1>
                      <p className="font-['Lora:Regular'] font-normal text-[18px] text-[#5c6470] mt-[8px] leading-[1.6]">
                        Enter your card details to securely complete your booking.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-[36px] lg:gap-[48px] items-start">
                      {/* LEFT COLUMN: CARD INPUTS */}
                      <div className="lg:col-span-7 flex flex-col gap-[18px]">
                        <div>
                          <div className="flex items-center justify-between mb-[6px]">
                            <label className="block text-[13px] font-['Lora:Medium'] text-[#1e252b] uppercase tracking-[0.02em]">
                              ENTER CARD NUMBER:
                            </label>
                            <div className="flex items-center gap-[6px] text-[11px] font-mono text-[#6b7280]">
                              <span>VISA</span>
                              <span>•</span>
                              <span>MASTERCARD</span>
                              <span>•</span>
                              <span>RUPAY</span>
                            </div>
                          </div>
                          <div className="relative">
                            <input
                              type="text"
                              value={cardNumber}
                              onChange={(e) => handleCardNumberChange(e.target.value)}
                              placeholder="XXXX  XXXX  XXXX  XXXX"
                              maxLength={22}
                              className="w-full px-[16px] py-[13px] bg-[#fdfdfd] border border-[#d9dde3] rounded-[3px] text-[14px] font-['Lora:Regular'] text-[#1e252b] placeholder-[#8c949f] hover:border-[#7c510a] focus:outline-none focus:border-[#7c510a] transition-colors"
                            />
                            <div className="absolute right-[14px] top-1/2 -translate-y-1/2 text-[#7c510a]">
                              💳
                            </div>
                          </div>
                        </div>

                        <div>
                          <label className="block text-[13px] font-['Lora:Medium'] text-[#1e252b] uppercase tracking-[0.02em] mb-[6px]">
                            ENTER NAME ON CARD
                          </label>
                          <input
                            type="text"
                            value={cardName || fullName || ""}
                            onChange={(e) => {
                              setCardName(e.target.value);
                              if (cardError) setCardError("");
                            }}
                            placeholder="e.g. Shiva Kumar"
                            className="w-full px-[16px] py-[13px] bg-[#fdfdfd] border border-[#d9dde3] rounded-[3px] text-[14px] font-['Lora:Regular'] text-[#1e252b] placeholder-[#8c949f] hover:border-[#7c510a] focus:outline-none focus:border-[#7c510a] transition-colors"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-[16px]">
                          <div>
                            <label className="block text-[13px] font-['Lora:Medium'] text-[#1e252b] uppercase tracking-[0.02em] mb-[6px]">
                              EXPIRY DATE
                            </label>
                            <input
                              type="text"
                              value={cardExpiry}
                              onChange={(e) => handleCardExpiryChange(e.target.value)}
                              placeholder="MM / YY"
                              maxLength={7}
                              className="w-full px-[16px] py-[13px] bg-[#fdfdfd] border border-[#d9dde3] rounded-[3px] text-[14px] font-['Lora:Regular'] text-[#1e252b] placeholder-[#8c949f] hover:border-[#7c510a] focus:outline-none focus:border-[#7c510a] transition-colors"
                            />
                          </div>
                          <div>
                            <label className="block text-[13px] font-['Lora:Medium'] text-[#1e252b] uppercase tracking-[0.02em] mb-[6px]">
                              CVV
                            </label>
                            <input
                              type="password"
                              maxLength={4}
                              value={cardCvv}
                              onChange={(e) => handleCardCvvChange(e.target.value)}
                              placeholder="•••"
                              className="w-full px-[16px] py-[13px] bg-[#fdfdfd] border border-[#d9dde3] rounded-[3px] text-[14px] font-['Lora:Regular'] text-[#1e252b] placeholder-[#8c949f] hover:border-[#7c510a] focus:outline-none focus:border-[#7c510a] transition-colors"
                            />
                          </div>
                        </div>

                        {/* Save card checkbox */}
                        <label className="flex items-center gap-[10px] cursor-pointer pt-[4px]">
                          <input
                            type="checkbox"
                            checked={saveCard}
                            onChange={(e) => setSaveCard(e.target.checked)}
                            className="w-[16px] h-[16px] accent-[#7c510a] rounded-[2px] cursor-pointer"
                          />
                          <span className="font-['Lora:Medium'] font-medium text-[13px] text-[#7c510a] uppercase tracking-wide">
                            SAVE CARD FOR FUTURE BOOKINGS
                          </span>
                        </label>

                        {cardError && (
                          <p className="text-[13px] font-['Lora:Regular'] text-[#b91c1c] bg-[#fef2f2] border border-[#fecaca] p-[10px] rounded-[3px]">
                            {cardError}
                          </p>
                        )}

                        {/* ACTION BUTTONS */}
                        <div className="pt-[24px] mt-[28px] border-t border-[#f0ede6] flex flex-col sm:flex-row items-center gap-[16px]">
                          <button
                            type="button"
                            onClick={() => {
                              setBookingStep(4);
                              window.scrollTo({ top: 0, behavior: "smooth" });
                            }}
                            className="w-full sm:w-auto px-[32px] py-[13px] bg-white border border-[#1e252b] text-[#1e252b] font-['Lora:Medium'] font-medium text-[14px] uppercase tracking-wide rounded-[3px] hover:bg-[#fbf9f5] transition-colors cursor-pointer text-center"
                          >
                            ← BACK
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const cleanCard = cardNumber.replace(/\D/g, "");
                              if (cleanCard.length < 15 || cleanCard.length > 19) {
                                setCardError("Please enter a valid 16-digit card number.");
                                return;
                              }
                              if (!isValidLuhnCard(cleanCard)) {
                                setCardError("Invalid card number. Failed checksum validation. Please check your card digits.");
                                return;
                              }
                              const effectiveName = (cardName.trim() || fullName.trim());
                              if (!effectiveName || effectiveName.length < 3 || !/^[a-zA-Z\s.]+$/.test(effectiveName)) {
                                setCardError("Please enter a valid cardholder name (minimum 3 letters, alphabets only).");
                                return;
                              }
                              const cleanExp = cardExpiry.replace(/\D/g, "");
                              if (cleanExp.length < 4) {
                                setCardError("Please enter a valid expiry date in MM / YY format.");
                                return;
                              }
                              const expMonth = parseInt(cleanExp.slice(0, 2), 10);
                              const expYear = parseInt(cleanExp.slice(2, 4), 10) + 2000;
                              if (expMonth < 1 || expMonth > 12) {
                                setCardError("Invalid expiry month. Month must be between 01 and 12.");
                                return;
                              }
                              const today = new Date();
                              const currentYr = today.getFullYear();
                              const currentMo = today.getMonth() + 1;
                              if (expYear < currentYr || (expYear === currentYr && expMonth < currentMo)) {
                                setCardError("This card has expired. Please enter a valid card with a future expiry date.");
                                return;
                              }
                              const cleanCvv = cardCvv.replace(/\D/g, "");
                              if (cleanCvv.length < 3 || cleanCvv.length > 4 || cleanCvv === "000") {
                                setCardError("Please enter a valid 3 or 4-digit security code (CVV) from the back of your card.");
                                return;
                              }

                              const generatedOtp = Math.floor(100000 + Math.random() * 900000).toString();
                              setExpectedCardOtp(generatedOtp);
                              setCardError("");
                              setCardOtp(["", "", "", "", "", ""]);
                              setCardOtpError("");
                              setOtpResendSeconds(30);
                              setCardStage("otp");
                              window.scrollTo({ top: 0, behavior: "smooth" });
                            }}
                            className="w-full sm:w-auto px-[36px] py-[13px] bg-[#20242b] hover:bg-[#7c510a] text-white font-['Lora:Medium'] font-medium text-[14px] uppercase tracking-wide rounded-[3px] transition-all duration-300 shadow-sm hover:shadow-md cursor-pointer text-center"
                          >
                            PROCEED TO VERIFY OTP →
                          </button>
                        </div>
                      </div>

                      {/* RIGHT COLUMN: SUMMARY BOX */}
                      <div className="lg:col-span-5 bg-white border border-[#e8e4db] rounded-[4px] p-[24px] sm:p-[28px] flex flex-col gap-[24px]">
                        {/* 1. BOOKING DETAILS */}
                        <div className="border-b border-[#f0ede6] pb-[20px]">
                          <h2 className="font-['Lora:Medium'] font-medium text-[18px] text-[#1e252b] mb-[14px]">
                            1. BOOKING DETAILS
                          </h2>
                          <ul className="flex flex-col gap-[10px] text-[14px]">
                            <li className="flex items-baseline gap-[6px]">
                              <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b] shrink-0">• Experience:</span>
                              <span className="font-['Lora:Regular'] font-normal text-[14px] text-[#4f5661]">{currentExperience.displayTitle}</span>
                            </li>
                            <li className="flex items-baseline gap-[6px]">
                              <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b] shrink-0">• Dates:</span>
                              <span className="font-['Lora:Regular'] font-normal text-[14px] text-[#4f5661]">{formattedDateRange || formattedDate}</span>
                            </li>
                            <li className="flex items-baseline gap-[6px]">
                              <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b] shrink-0">• Planning For:</span>
                              <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#7c510a]">{daysCount} {daysCount === 1 ? "Day" : "Days"}</span>
                            </li>
                            <li className="flex items-baseline gap-[6px]">
                              <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b] shrink-0">• Duration:</span>
                              <span className="font-['Lora:Regular'] font-normal text-[14px] text-[#4f5661]">
                                {daysCount > 1 ? `${daysCount} Days (${currentExperience.duration})` : currentExperience.duration}
                              </span>
                            </li>
                            <li className="flex items-baseline gap-[6px]">
                              <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b] shrink-0">• Number of Guests:</span>
                              <span className="font-['Lora:Regular'] font-normal text-[14px] text-[#4f5661]">{guestCount} Guests</span>
                            </li>
                          </ul>
                        </div>

                        {/* 2. GUEST DETAILS */}
                        <div className="border-b border-[#f0ede6] pb-[20px]">
                          <h2 className="font-['Lora:Medium'] font-medium text-[18px] text-[#1e252b] mb-[14px]">
                            2. GUEST DETAILS
                          </h2>
                          <ul className="flex flex-col gap-[10px] text-[14px]">
                            <li className="flex items-baseline gap-[6px]">
                              <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b] shrink-0">• Full Name:</span>
                              <span className="font-['Lora:Regular'] font-normal text-[14px] text-[#4f5661]">{fullName || "Shiva Designer"}</span>
                            </li>
                            <li className="flex items-baseline gap-[6px]">
                              <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b] shrink-0">• Phone Number:</span>
                              <span className="font-['Lora:Regular'] font-normal text-[14px] text-[#4f5661]">{phone || "6302848001"}</span>
                            </li>
                            <li className="flex items-baseline gap-[6px]">
                              <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b] shrink-0">• Email Address:</span>
                              <span className="font-['Lora:Regular'] font-normal text-[14px] text-[#4f5661] break-all sm:break-normal">{email || "shivadesignerr@gmail.com"}</span>
                            </li>
                          </ul>
                        </div>

                        {/* 3. PRICE SUMMARY */}
                        <div className={paymentOption === "advance" ? "border-b border-[#f0ede6] pb-[20px]" : "pb-[4px]"}>
                          <h2 className="font-['Lora:Medium'] font-medium text-[18px] text-[#1e252b] mb-[14px]">
                            3. PRICE SUMMARY
                          </h2>
                          <ul className="flex flex-col gap-[10px] text-[14px]">
                            <li className="flex items-center justify-between">
                              <span className="font-['Lora:Regular'] font-normal text-[14px] text-[#1e252b]">
                                • {currentExperience.displayTitle} {daysCount > 1 ? `(${daysCount} Days × ₹${currentExperience.price.toLocaleString("en-IN")})` : ""}
                              </span>
                              <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b]">₹{basePrice.toLocaleString("en-IN")}</span>
                            </li>
                            <li className="flex items-center justify-between pt-[10px] border-t border-[#f0ede6] text-[#1e252b]">
                              <span className="font-['Lora:Medium'] font-medium text-[14px]">• TOTAL</span>
                              <span className="font-['Lora:Medium'] font-medium text-[14px]">₹{finalTotal.toLocaleString("en-IN")}</span>
                            </li>
                          </ul>
                        </div>

                        {/* 4. PAYMENT SUMMARY (If advance chosen) */}
                        {paymentOption === "advance" && (
                          <div className="pb-[4px]">
                            <h2 className="font-['Lora:Medium'] font-medium text-[18px] text-[#1e252b] mb-[14px]">
                              4. PAYMENT SUMMARY
                            </h2>
                            <ul className="flex flex-col gap-[10px] text-[14px]">
                              <li className="flex items-center justify-between">
                                <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b]">• Paying Now:</span>
                                <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b]">₹{advanceAmount.toLocaleString("en-IN")}</span>
                              </li>
                              <li className="flex items-center justify-between">
                                <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b]">• Remaining Amount:</span>
                                <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b]">₹{remainingAmount.toLocaleString("en-IN")}</span>
                              </li>
                            </ul>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* SUB-PHASE 2: BANK OTP VERIFICATION */}
                {cardStage === "otp" && (
                  <div>
                    <div className="mb-[32px]">
                      <h1 className="font-['Lora:Medium'] font-medium text-[18px] text-[#1e252b] uppercase tracking-[0.03em] flex items-center gap-[10px]">
                        <span className="w-[26px] h-[26px] rounded-full border border-[#1e252b] inline-flex items-center justify-center text-[13px] font-normal shrink-0">
                          5
                        </span>
                        <span>BANK OTP VERIFICATION</span>
                      </h1>
                      <p className="font-['Lora:Regular'] font-normal text-[18px] text-[#5c6470] mt-[8px] leading-[1.6]">
                        Enter the 6-digit OTP sent to your registered mobile number ending with <strong>•••• {phone.replace(/\D/g, "").slice(-4) || "3576"}</strong> to authenticate your card payment.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-[36px] lg:gap-[48px] items-start">
                      {/* LEFT COLUMN: OTP INPUT */}
                      <div className="lg:col-span-7 flex flex-col gap-[20px]">
                        {/* Security Banner */}
                        <div className="p-[16px] bg-[#fbf9f5] border border-[#e8e4db] rounded-[4px] flex items-center justify-between">
                          <div className="flex items-center gap-[10px]">
                            <span className="text-[20px]">🔒</span>
                            <div>
                              <p className="font-['Lora:Medium'] text-[14px] text-[#1e252b]">
                                3D Secure 2.0 Authentication
                              </p>
                              <p className="font-['Lora:Regular'] text-[12px] text-[#5c6470]">
                                Verified by Visa &amp; Mastercard Identity Check
                              </p>
                            </div>
                          </div>
                          <span className="font-mono text-[13px] font-semibold text-[#7c510a]">
                            ₹{payableAmount.toLocaleString("en-IN")}
                          </span>
                        </div>

                        {/* Real-time SMS Dispatch Alert Card */}
                        <div className="bg-[#eff6ff] border border-[#bfdbfe] rounded-[4px] p-[14px] flex items-start gap-[10px]">
                          <span className="text-[20px]">📱</span>
                          <div className="flex-1">
                            <p className="text-[13px] font-['Lora:Medium'] text-[#1e40af]">
                              Bank Security SMS dispatched to <strong>+91 •••••• {phone.replace(/\D/g, "").slice(-4) || "3576"}</strong>
                            </p>
                            <p className="text-[12px] font-['Lora:Regular'] text-[#1d4ed8] mt-[3px]">
                              Authentication OTP: <strong className="font-mono text-[14px] bg-white px-[8px] py-[2px] border border-[#93c5fd] rounded tracking-wider text-[#1e3a8a]">{expectedCardOtp}</strong> (Valid for 10 minutes)
                            </p>
                          </div>
                        </div>

                        {/* 6-Digit OTP Boxes */}
                        <div>
                          <label className="block text-[13px] font-['Lora:Medium'] text-[#1e252b] uppercase tracking-[0.02em] mb-[12px]">
                            ENTER 6-DIGIT OTP:
                          </label>
                          <div className="flex items-center gap-[6px] sm:gap-[12px]">
                            {cardOtp.map((digit, idx) => (
                              <input
                                key={idx}
                                id={`card-otp-${idx}`}
                                type="text"
                                inputMode="numeric"
                                maxLength={1}
                                value={digit}
                                onChange={(e) => handleOtpBoxChange(idx, e.target.value, cardOtp, setCardOtp, "card-otp")}
                                onKeyDown={(e) => handleOtpBoxKeyDown(idx, e, cardOtp, setCardOtp, "card-otp")}
                                onPaste={(e) => handleOtpBoxPaste(e, setCardOtp, "card-otp")}
                                className="flex-1 min-w-[36px] max-w-[50px] h-[46px] sm:h-[56px] text-center font-['Lora:SemiBold'] text-[20px] text-[#1e252b] bg-[#fdfdfd] border border-[#d9dde3] rounded-[4px] hover:border-[#7c510a] focus:outline-none focus:border-[#7c510a] focus:ring-1 focus:ring-[#7c510a] transition-all"
                              />
                            ))}
                          </div>
                          <p className="text-[12px] font-['Lora:Regular'] text-[#6b7280] mt-[8px]">
                            Enter the exact 6-digit OTP received on your mobile to authenticate.
                          </p>
                        </div>

                        {/* Resend Timer */}
                        <div className="text-[13px] font-['Lora:Regular'] text-[#5c6470] flex items-center justify-between">
                          <span>Didn't receive the OTP?</span>
                          {otpResendSeconds > 0 ? (
                            <span className="text-[#8c949f]">
                              Resend in <strong className="font-mono">{otpResendSeconds}s</strong>
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                const newOtp = Math.floor(100000 + Math.random() * 900000).toString();
                                setExpectedCardOtp(newOtp);
                                setOtpResendSeconds(30);
                                setCardOtp(["", "", "", "", "", ""]);
                                setCardOtpError("");
                              }}
                              className="text-[#20242b] hover:text-[#7c510a] font-['Lora:Medium'] hover:underline cursor-pointer transition-colors"
                            >
                              Resend OTP
                            </button>
                          )}
                        </div>

                        {cardOtpError && (
                          <p className="text-[13px] font-['Lora:Regular'] text-[#b91c1c] bg-[#fef2f2] border border-[#fecaca] p-[10px] rounded-[3px]">
                            {cardOtpError}
                          </p>
                        )}

                        {/* ACTION BUTTONS */}
                        <div className="pt-[24px] mt-[16px] border-t border-[#f0ede6] flex flex-col sm:flex-row items-center gap-[16px]">
                          <button
                            type="button"
                            onClick={() => {
                              setCardStage("details");
                              setCardOtpError("");
                            }}
                            className="w-full sm:w-auto px-[32px] py-[13px] bg-white border border-[#1e252b] text-[#1e252b] font-['Lora:Medium'] font-medium text-[14px] uppercase tracking-wide rounded-[3px] hover:bg-[#fbf9f5] transition-colors cursor-pointer text-center"
                          >
                            ← BACK TO CARD DETAILS
                          </button>
                          <button
                            type="button"
                            disabled={isVerifyingCardOtp}
                            onClick={() => {
                              const entered = cardOtp.join("");
                              if (entered.length < 6) {
                                setCardOtpError("Please enter the complete 6-digit OTP.");
                                return;
                              }
                              if (entered !== expectedCardOtp) {
                                setCardOtpError(`❌ Authentication Failed: Incorrect OTP entered. Please check the 6-digit verification code sent to your registered mobile ending in ${phone.replace(/\\D/g, "").slice(-4) || "3576"} and try again.`);
                                return;
                              }
                              setCardOtpError("");
                              setIsVerifyingCardOtp(true);
                              void completeBooking("CARD").finally(() => {
                                setIsVerifyingCardOtp(false);
                              });
                            }}
                            className="w-full sm:w-auto px-[36px] py-[13px] bg-[#20242b] hover:bg-[#7c510a] disabled:opacity-50 text-white font-['Lora:Medium'] font-medium text-[14px] uppercase tracking-wide rounded-[3px] transition-all duration-300 shadow-sm hover:shadow-md cursor-pointer text-center flex items-center justify-center gap-[8px]"
                          >
                            {isVerifyingCardOtp || isCompletingBooking ? (
                              <>
                                <span className="animate-spin">⏳</span>
                                <span>VERIFYING OTP WITH BANK...</span>
                              </>
                            ) : (
                              <span>SUBMIT OTP &amp; PAY ₹{payableAmount.toLocaleString("en-IN")} →</span>
                            )}
                          </button>
                        </div>
                      </div>

                      {/* RIGHT COLUMN: SUMMARY BOX */}
                      <div className="lg:col-span-5 bg-white border border-[#e8e4db] rounded-[4px] p-[24px] sm:p-[28px] flex flex-col gap-[24px]">
                        {/* 1. BOOKING DETAILS */}
                        <div className="border-b border-[#f0ede6] pb-[20px]">
                          <h2 className="font-['Lora:Medium'] font-medium text-[18px] text-[#1e252b] mb-[14px]">
                            1. BOOKING DETAILS
                          </h2>
                          <ul className="flex flex-col gap-[10px] text-[14px]">
                            <li className="flex items-baseline gap-[6px]">
                              <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b] shrink-0">• Experience:</span>
                              <span className="font-['Lora:Regular'] font-normal text-[14px] text-[#4f5661]">{currentExperience.displayTitle}</span>
                            </li>
                            <li className="flex items-baseline gap-[6px]">
                              <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b] shrink-0">• Dates:</span>
                              <span className="font-['Lora:Regular'] font-normal text-[14px] text-[#4f5661]">{formattedDateRange || formattedDate}</span>
                            </li>
                            <li className="flex items-baseline gap-[6px]">
                              <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b] shrink-0">• Planning For:</span>
                              <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#7c510a]">{daysCount} {daysCount === 1 ? "Day" : "Days"}</span>
                            </li>
                            <li className="flex items-baseline gap-[6px]">
                              <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b] shrink-0">• Duration:</span>
                              <span className="font-['Lora:Regular'] font-normal text-[14px] text-[#4f5661]">
                                {daysCount > 1 ? `${daysCount} Days (${currentExperience.duration})` : currentExperience.duration}
                              </span>
                            </li>
                            <li className="flex items-baseline gap-[6px]">
                              <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b] shrink-0">• Number of Guests:</span>
                              <span className="font-['Lora:Regular'] font-normal text-[14px] text-[#4f5661]">{guestCount} Guests</span>
                            </li>
                          </ul>
                        </div>

                        {/* 2. GUEST DETAILS */}
                        <div className="border-b border-[#f0ede6] pb-[20px]">
                          <h2 className="font-['Lora:Medium'] font-medium text-[18px] text-[#1e252b] mb-[14px]">
                            2. GUEST DETAILS
                          </h2>
                          <ul className="flex flex-col gap-[10px] text-[14px]">
                            <li className="flex items-baseline gap-[6px]">
                              <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b] shrink-0">• Full Name:</span>
                              <span className="font-['Lora:Regular'] font-normal text-[14px] text-[#4f5661]">{fullName || "Shiva Designer"}</span>
                            </li>
                            <li className="flex items-baseline gap-[6px]">
                              <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b] shrink-0">• Phone Number:</span>
                              <span className="font-['Lora:Regular'] font-normal text-[14px] text-[#4f5661]">{phone || "6302848001"}</span>
                            </li>
                            <li className="flex items-baseline gap-[6px]">
                              <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b] shrink-0">• Email Address:</span>
                              <span className="font-['Lora:Regular'] font-normal text-[14px] text-[#4f5661] break-all sm:break-normal">{email || "shivadesignerr@gmail.com"}</span>
                            </li>
                          </ul>
                        </div>

                        {/* 3. PRICE SUMMARY */}
                        <div className={paymentOption === "advance" ? "border-b border-[#f0ede6] pb-[20px]" : "pb-[4px]"}>
                          <h2 className="font-['Lora:Medium'] font-medium text-[18px] text-[#1e252b] mb-[14px]">
                            3. PRICE SUMMARY
                          </h2>
                          <ul className="flex flex-col gap-[10px] text-[14px]">
                            <li className="flex items-center justify-between">
                              <span className="font-['Lora:Regular'] font-normal text-[14px] text-[#1e252b]">
                                • {currentExperience.displayTitle} {daysCount > 1 ? `(${daysCount} Days × ₹${currentExperience.price.toLocaleString("en-IN")})` : ""}
                              </span>
                              <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b]">₹{basePrice.toLocaleString("en-IN")}</span>
                            </li>
                            <li className="flex items-center justify-between pt-[10px] border-t border-[#f0ede6] text-[#1e252b]">
                              <span className="font-['Lora:Medium'] font-medium text-[14px]">• TOTAL</span>
                              <span className="font-['Lora:Medium'] font-medium text-[14px]">₹{finalTotal.toLocaleString("en-IN")}</span>
                            </li>
                          </ul>
                        </div>

                        {/* 4. PAYMENT SUMMARY (If advance chosen) */}
                        {paymentOption === "advance" && (
                          <div className="pb-[4px]">
                            <h2 className="font-['Lora:Medium'] font-medium text-[18px] text-[#1e252b] mb-[14px]">
                              4. PAYMENT SUMMARY
                            </h2>
                            <ul className="flex flex-col gap-[10px] text-[14px]">
                              <li className="flex items-center justify-between">
                                <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b]">• Paying Now:</span>
                                <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b]">₹{advanceAmount.toLocaleString("en-IN")}</span>
                              </li>
                              <li className="flex items-center justify-between">
                                <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b]">• Remaining Amount:</span>
                                <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b]">₹{remainingAmount.toLocaleString("en-IN")}</span>
                              </li>
                            </ul>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 4.C: NET BANKING METHOD GATEWAY (Bank Selection -> Bank Account Details -> OTP -> Confirmation) */}
            {paymentMethod === "netbanking" && (
              <div>
                {/* SUB-PHASE 1: SELECT YOUR BANK */}
                {netBankingStage === "select-bank" && (
                  <div>
                    <div className="mb-[32px]">
                      <h1 className="font-['Lora:Medium'] font-medium text-[18px] text-[#1e252b] uppercase tracking-[0.03em] flex items-center gap-[10px]">
                        <span className="w-[26px] h-[26px] rounded-full border border-[#1e252b] inline-flex items-center justify-center text-[13px] font-normal shrink-0">
                          5
                        </span>
                        <span>SELECT YOUR BANK FOR NET BANKING</span>
                      </h1>
                      <p className="font-['Lora:Regular'] font-normal text-[18px] text-[#5c6470] mt-[8px] leading-[1.6]">
                        Select your bank from popular options below or choose from all other supported banks.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-[36px] lg:gap-[48px] items-start">
                      {/* LEFT COLUMN: BANK SELECTION */}
                      <div className="lg:col-span-7 flex flex-col gap-[20px]">
                        {/* 6 Popular Banks Grid */}
                        <div>
                          <label className="block text-[13px] font-['Lora:Medium'] text-[#1e252b] uppercase tracking-[0.02em] mb-[12px]">
                            POPULAR BANKS:
                          </label>
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-[12px]">
                            {[
                              { id: "HDFC Bank", short: "HDFC", color: "#004c8f", badgeBg: "#e6f0fa" },
                              { id: "State Bank of India", short: "SBI", color: "#280071", badgeBg: "#f0ebfa" },
                              { id: "ICICI Bank", short: "ICICI", color: "#b02a30", badgeBg: "#faebeb" },
                              { id: "Axis Bank", short: "AXIS", color: "#97144d", badgeBg: "#fcedf3" },
                              { id: "Kotak Mahindra Bank", short: "KOTAK", color: "#ed1c24", badgeBg: "#fae8e8" },
                              { id: "Punjab National Bank", short: "PNB", color: "#a2001d", badgeBg: "#fae6ea" },
                            ].map((bank) => {
                              const isSelected = selectedBank === bank.id;
                              return (
                                <button
                                  key={bank.id}
                                  type="button"
                                  onClick={() => setSelectedBank(bank.id)}
                                  className={`p-[14px] border rounded-[4px] flex flex-col items-center justify-center gap-[8px] transition-all cursor-pointer ${
                                    isSelected
                                      ? "border-[#7c510a] bg-[#faf5eb] ring-1 ring-[#7c510a]"
                                      : "border-[#d9dde3] bg-[#fdfdfd] hover:border-[#7c510a] hover:bg-white"
                                  }`}
                                >
                                  <div
                                    className="w-[38px] h-[38px] rounded-full flex items-center justify-center font-bold text-[12px] tracking-wider"
                                    style={{ backgroundColor: bank.badgeBg, color: bank.color }}
                                  >
                                    {bank.short}
                                  </div>
                                  <span className="font-['Lora:Medium'] text-[13px] text-[#1e252b] text-center leading-tight">
                                    {bank.id}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* All Other Banks Dropdown */}
                        <div>
                          <label className="block text-[13px] font-['Lora:Medium'] text-[#1e252b] uppercase tracking-[0.02em] mb-[6px]">
                            OR SELECT FROM ALL OTHER BANKS:
                          </label>
                          <select
                            value={selectedBank}
                            onChange={(e) => setSelectedBank(e.target.value)}
                            className="w-full px-[16px] py-[13px] bg-[#fdfdfd] border border-[#d9dde3] rounded-[3px] text-[14px] font-['Lora:Regular'] text-[#1e252b] hover:border-[#7c510a] focus:outline-none focus:border-[#7c510a] transition-colors cursor-pointer"
                          >
                            <option value="HDFC Bank">HDFC Bank</option>
                            <option value="State Bank of India">State Bank of India (SBI)</option>
                            <option value="ICICI Bank">ICICI Bank</option>
                            <option value="Axis Bank">Axis Bank</option>
                            <option value="Kotak Mahindra Bank">Kotak Mahindra Bank</option>
                            <option value="Punjab National Bank">Punjab National Bank (PNB)</option>
                            <option value="Bank of Baroda">Bank of Baroda</option>
                            <option value="Canara Bank">Canara Bank</option>
                            <option value="Union Bank of India">Union Bank of India</option>
                            <option value="IndusInd Bank">IndusInd Bank</option>
                            <option value="Federal Bank">Federal Bank</option>
                            <option value="IDFC First Bank">IDFC First Bank</option>
                            <option value="Yes Bank">Yes Bank</option>
                            <option value="Bank of India">Bank of India</option>
                            <option value="Central Bank of India">Central Bank of India</option>
                            <option value="Indian Overseas Bank">Indian Overseas Bank</option>
                          </select>
                        </div>

                        {/* ACTION BUTTONS */}
                        <div className="pt-[24px] mt-[28px] border-t border-[#f0ede6] flex flex-col sm:flex-row items-center gap-[16px]">
                          <button
                            type="button"
                            onClick={() => {
                              setBookingStep(4);
                              window.scrollTo({ top: 0, behavior: "smooth" });
                            }}
                            className="w-full sm:w-auto px-[32px] py-[13px] bg-white border border-[#1e252b] text-[#1e252b] font-['Lora:Medium'] font-medium text-[14px] uppercase tracking-wide rounded-[3px] hover:bg-[#fbf9f5] transition-colors cursor-pointer text-center"
                          >
                            ← BACK
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setNetBankingStage("account-details");
                              window.scrollTo({ top: 0, behavior: "smooth" });
                            }}
                            className="w-full sm:w-auto px-[36px] py-[13px] bg-[#20242b] hover:bg-[#7c510a] text-white font-['Lora:Medium'] font-medium text-[14px] uppercase tracking-wide rounded-[3px] transition-all duration-300 shadow-sm hover:shadow-md cursor-pointer text-center"
                          >
                            CONTINUE TO NET BANKING →
                          </button>
                        </div>
                      </div>

                      {/* RIGHT COLUMN: SUMMARY BOX */}
                      <div className="lg:col-span-5 bg-white border border-[#e8e4db] rounded-[4px] p-[24px] sm:p-[28px] flex flex-col gap-[24px]">
                        {/* 1. BOOKING DETAILS */}
                        <div className="border-b border-[#f0ede6] pb-[20px]">
                          <h2 className="font-['Lora:Medium'] font-medium text-[18px] text-[#1e252b] mb-[14px]">
                            1. BOOKING DETAILS
                          </h2>
                          <ul className="flex flex-col gap-[10px] text-[14px]">
                            <li className="flex items-baseline gap-[6px]">
                              <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b] shrink-0">• Experience:</span>
                              <span className="font-['Lora:Regular'] font-normal text-[14px] text-[#4f5661]">{currentExperience.displayTitle}</span>
                            </li>
                            <li className="flex items-baseline gap-[6px]">
                              <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b] shrink-0">• Dates:</span>
                              <span className="font-['Lora:Regular'] font-normal text-[14px] text-[#4f5661]">{formattedDateRange || formattedDate}</span>
                            </li>
                            <li className="flex items-baseline gap-[6px]">
                              <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b] shrink-0">• Planning For:</span>
                              <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#7c510a]">{daysCount} {daysCount === 1 ? "Day" : "Days"}</span>
                            </li>
                            <li className="flex items-baseline gap-[6px]">
                              <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b] shrink-0">• Duration:</span>
                              <span className="font-['Lora:Regular'] font-normal text-[14px] text-[#4f5661]">
                                {daysCount > 1 ? `${daysCount} Days (${currentExperience.duration})` : currentExperience.duration}
                              </span>
                            </li>
                            <li className="flex items-baseline gap-[6px]">
                              <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b] shrink-0">• Number of Guests:</span>
                              <span className="font-['Lora:Regular'] font-normal text-[14px] text-[#4f5661]">{guestCount} Guests</span>
                            </li>
                          </ul>
                        </div>

                        {/* 2. GUEST DETAILS */}
                        <div className="border-b border-[#f0ede6] pb-[20px]">
                          <h2 className="font-['Lora:Medium'] font-medium text-[18px] text-[#1e252b] mb-[14px]">
                            2. GUEST DETAILS
                          </h2>
                          <ul className="flex flex-col gap-[10px] text-[14px]">
                            <li className="flex items-baseline gap-[6px]">
                              <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b] shrink-0">• Full Name:</span>
                              <span className="font-['Lora:Regular'] font-normal text-[14px] text-[#4f5661]">{fullName || "Shiva Designer"}</span>
                            </li>
                            <li className="flex items-baseline gap-[6px]">
                              <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b] shrink-0">• Phone Number:</span>
                              <span className="font-['Lora:Regular'] font-normal text-[14px] text-[#4f5661]">{phone || "6302848001"}</span>
                            </li>
                            <li className="flex items-baseline gap-[6px]">
                              <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b] shrink-0">• Email Address:</span>
                              <span className="font-['Lora:Regular'] font-normal text-[14px] text-[#4f5661] break-all sm:break-normal">{email || "shivadesignerr@gmail.com"}</span>
                            </li>
                          </ul>
                        </div>

                        {/* 3. PRICE SUMMARY */}
                        <div className={paymentOption === "advance" ? "border-b border-[#f0ede6] pb-[20px]" : "pb-[4px]"}>
                          <h2 className="font-['Lora:Medium'] font-medium text-[18px] text-[#1e252b] mb-[14px]">
                            3. PRICE SUMMARY
                          </h2>
                          <ul className="flex flex-col gap-[10px] text-[14px]">
                            <li className="flex items-center justify-between">
                              <span className="font-['Lora:Regular'] font-normal text-[14px] text-[#1e252b]">
                                • {currentExperience.displayTitle} {daysCount > 1 ? `(${daysCount} Days × ₹${currentExperience.price.toLocaleString("en-IN")})` : ""}
                              </span>
                              <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b]">₹{basePrice.toLocaleString("en-IN")}</span>
                            </li>
                            <li className="flex items-center justify-between pt-[10px] border-t border-[#f0ede6] text-[#1e252b]">
                              <span className="font-['Lora:Medium'] font-medium text-[14px]">• TOTAL</span>
                              <span className="font-['Lora:Medium'] font-medium text-[14px]">₹{finalTotal.toLocaleString("en-IN")}</span>
                            </li>
                          </ul>
                        </div>

                        {/* 4. PAYMENT SUMMARY (If advance chosen) */}
                        {paymentOption === "advance" && (
                          <div className="pb-[4px]">
                            <h2 className="font-['Lora:Medium'] font-medium text-[18px] text-[#1e252b] mb-[14px]">
                              4. PAYMENT SUMMARY
                            </h2>
                            <ul className="flex flex-col gap-[10px] text-[14px]">
                              <li className="flex items-center justify-between">
                                <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b]">• Paying Now:</span>
                                <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b]">₹{advanceAmount.toLocaleString("en-IN")}</span>
                              </li>
                              <li className="flex items-center justify-between">
                                <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b]">• Remaining Amount:</span>
                                <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b]">₹{remainingAmount.toLocaleString("en-IN")}</span>
                              </li>
                            </ul>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* SUB-PHASE 2: BANK ACCOUNT DETAILS & AUTHORIZATION */}
                {netBankingStage === "account-details" && (() => {
                  const branchInfo = BANK_BRANCH_DATA[selectedBank] || {
                    ifsc: "HDFC0000240",
                    branch: "Banjara Hills, Hyderabad",
                    fullName: selectedBank,
                    logoColor: "#004c8f"
                  };
                  return (
                    <div>
                      <div className="mb-[32px]">
                        <h1 className="font-['Lora:Medium'] font-medium text-[18px] text-[#1e252b] uppercase tracking-[0.03em] flex items-center gap-[10px]">
                          <span className="w-[26px] h-[26px] rounded-full border border-[#1e252b] inline-flex items-center justify-center text-[13px] font-normal shrink-0">
                            5
                          </span>
                          <span>NET BANKING GATEWAY — {selectedBank.toUpperCase()}</span>
                        </h1>
                        <p className="font-['Lora:Regular'] font-normal text-[18px] text-[#5c6470] mt-[8px] leading-[1.6]">
                          Verify your bank account details and request an authentication OTP to authorize the payment.
                        </p>
                      </div>

                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-[36px] lg:gap-[48px] items-start">
                        {/* LEFT COLUMN: BANK ACCOUNT FORM & DETAILS */}
                        <div className="lg:col-span-7 min-w-0 flex flex-col gap-[20px]">
                          {/* Bank Portal Card */}
                          <div className="bg-[#fbf9f5] border border-[#e8e4db] rounded-[4px] p-[16px] sm:p-[24px] flex flex-col gap-[18px]">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-[10px] pb-[14px] border-b border-[#e8e4db]">
                              <div className="flex items-center gap-[12px] min-w-0 flex-1">
                                <div
                                  className="w-[40px] h-[40px] shrink-0 rounded-full flex items-center justify-center text-white font-bold text-[16px] shadow-xs"
                                  style={{ backgroundColor: branchInfo.logoColor }}
                                >
                                  🏛️
                                </div>
                                <div className="min-w-0 flex-1">
                                  <p className="font-['Lora:Medium'] font-medium text-[15px] sm:text-[16px] text-[#1e252b] leading-snug">
                                    {branchInfo.fullName}
                                  </p>
                                  <p className="font-['Lora:Regular'] text-[12px] text-[#5c6470]">
                                    🔒 256-Bit SSL Encrypted Banking Session
                                  </p>
                                </div>
                              </div>
                              <span className="self-start sm:self-center px-[8px] py-[3px] bg-[#dcfce7] border border-[#bbf7d0] text-[#166534] text-[11px] font-['Lora:Medium'] rounded-[2px] whitespace-nowrap shrink-0">
                                VERIFIED GATEWAY
                              </span>
                            </div>

                            {/* Form Inputs for Net Banking */}
                            <div className="flex flex-col gap-[14px] text-[14px]">
                              {/* Customer ID */}
                              <div>
                                <label className="block text-[12px] font-['Lora:Medium'] text-[#1e252b] uppercase tracking-wide mb-[4px]">
                                  NET BANKING CUSTOMER ID / USER ID:
                                </label>
                                <input
                                  type="text"
                                  value={netBankingCustomerId}
                                  onChange={(e) => {
                                    setNetBankingCustomerId(e.target.value);
                                    if (netBankingDetailsError) setNetBankingDetailsError("");
                                  }}
                                  placeholder="Enter your 6-12 character Customer ID"
                                  className="w-full px-[14px] py-[10px] bg-white border border-[#d9dde3] rounded-[3px] text-[14px] font-mono text-[#1e252b] focus:outline-none focus:border-[#7c510a]"
                                />
                              </div>

                              {/* Password / IPIN */}
                              <div>
                                <label className="block text-[12px] font-['Lora:Medium'] text-[#1e252b] uppercase tracking-wide mb-[4px]">
                                  NET BANKING PASSWORD / IPIN:
                                </label>
                                <div className="relative">
                                  <input
                                    type={showNetBankingPassword ? "text" : "password"}
                                    value={netBankingPassword}
                                    onChange={(e) => {
                                      setNetBankingPassword(e.target.value);
                                      if (netBankingDetailsError) setNetBankingDetailsError("");
                                    }}
                                    placeholder="Enter your Net Banking Password / IPIN"
                                    className="w-full px-[14px] py-[10px] bg-white border border-[#d9dde3] rounded-[3px] text-[14px] font-mono text-[#1e252b] focus:outline-none focus:border-[#7c510a]"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => setShowNetBankingPassword(!showNetBankingPassword)}
                                    className="absolute right-[12px] top-1/2 -translate-y-1/2 text-[11px] font-['Lora:Medium'] text-[#20242b] hover:text-[#7c510a] hover:underline cursor-pointer transition-colors"
                                  >
                                    {showNetBankingPassword ? "HIDE" : "SHOW"}
                                  </button>
                                </div>
                              </div>

                              {/* Bank Account Number & Type */}
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-[12px]">
                                <div>
                                  <label className="block text-[12px] font-['Lora:Medium'] text-[#1e252b] uppercase tracking-wide mb-[4px]">
                                    BANK ACCOUNT NUMBER:
                                  </label>
                                  <input
                                    type="text"
                                    maxLength={18}
                                    value={netBankingAccountNumber}
                                    onChange={(e) => {
                                      setNetBankingAccountNumber(e.target.value.replace(/\D/g, ""));
                                      if (netBankingDetailsError) setNetBankingDetailsError("");
                                    }}
                                    placeholder="9 to 18 digits"
                                    className="w-full px-[14px] py-[10px] bg-white border border-[#d9dde3] rounded-[3px] text-[14px] font-mono text-[#1e252b] focus:outline-none focus:border-[#7c510a]"
                                  />
                                </div>
                                <div>
                                  <label className="block text-[12px] font-['Lora:Medium'] text-[#1e252b] uppercase tracking-wide mb-[4px]">
                                    ACCOUNT TYPE:
                                  </label>
                                  <div className="grid grid-cols-2 gap-[8px]">
                                    <button
                                      type="button"
                                      onClick={() => setNetBankingAccountType("savings")}
                                      className={`py-[9px] text-[13px] font-['Lora:Medium'] rounded-[3px] border cursor-pointer ${
                                        netBankingAccountType === "savings"
                                          ? "bg-[#7c510a] text-white border-[#7c510a]"
                                          : "bg-white text-[#5c6470] border-[#d9dde3] hover:border-[#7c510a]"
                                      }`}
                                    >
                                      Savings
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setNetBankingAccountType("current")}
                                      className={`py-[9px] text-[13px] font-['Lora:Medium'] rounded-[3px] border cursor-pointer ${
                                        netBankingAccountType === "current"
                                          ? "bg-[#7c510a] text-white border-[#7c510a]"
                                          : "bg-white text-[#5c6470] border-[#d9dde3] hover:border-[#7c510a]"
                                      }`}
                                    >
                                      Current
                                    </button>
                                  </div>
                                </div>
                              </div>

                              {/* Real Fetched Account Details Card */}
                              <div className="p-[14px] bg-white border border-[#e8e4db] rounded-[3px] flex flex-col gap-[10px]">
                                <div className="flex flex-wrap items-center justify-between gap-[6px]">
                                  <span className="font-['Lora:Regular'] text-[#5c6470]">Bank Branch:</span>
                                  <span className="font-['Lora:Medium'] text-[#1e252b] text-right">
                                    {branchInfo.branch}
                                  </span>
                                </div>
                                <div className="flex flex-wrap items-center justify-between gap-[6px]">
                                  <span className="font-['Lora:Regular'] text-[#5c6470]">IFSC Code:</span>
                                  <span className="font-mono font-medium text-[#1e252b]">
                                    {branchInfo.ifsc}
                                  </span>
                                </div>
                                <div className="flex flex-wrap items-center justify-between gap-[6px]">
                                  <span className="font-['Lora:Regular'] text-[#5c6470]">Account Holder:</span>
                                  <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b] break-all sm:break-normal">
                                    {(fullName || "REGULA SHIVA").toUpperCase()}
                                  </span>
                                </div>
                                <div className="flex flex-wrap items-center justify-between gap-[6px]">
                                  <span className="font-['Lora:Regular'] text-[#5c6470]">Debit Account:</span>
                                  <span className="font-mono font-medium text-[#1e252b]">
                                    •••• •••• •••• {netBankingAccountNumber.slice(-4) || "8294"} ({netBankingAccountType === "savings" ? "Savings" : "Current"})
                                  </span>
                                </div>
                                <div className="flex flex-wrap items-center justify-between gap-[6px]">
                                  <span className="font-['Lora:Regular'] text-[#5c6470]">Merchant / Payee:</span>
                                  <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b]">
                                    {gatewayConfig?.merchantName || "REGULA SHIVA"}
                                  </span>
                                </div>
                                <div className="flex flex-wrap items-center justify-between gap-[6px] pt-[8px] border-t border-[#f0ede6]">
                                  <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b]">Amount to Debit:</span>
                                  <span className="font-['Lora:Medium'] font-medium text-[18px] text-[#7c510a]">
                                    ₹{payableAmount.toLocaleString("en-IN")}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>

                          {netBankingDetailsError && (
                            <p className="text-[13px] font-['Lora:Regular'] text-[#b91c1c] bg-[#fef2f2] border border-[#fecaca] p-[10px] rounded-[3px]">
                              {netBankingDetailsError}
                            </p>
                          )}

                          {/* ACTION BUTTONS */}
                          <div className="pt-[24px] mt-[16px] border-t border-[#f0ede6] flex flex-col sm:flex-row items-stretch sm:items-center gap-[12px] sm:gap-[16px]">
                            <button
                              type="button"
                              onClick={() => {
                                setNetBankingStage("select-bank");
                                setNetBankingDetailsError("");
                                window.scrollTo({ top: 0, behavior: "smooth" });
                              }}
                              className="w-full sm:w-auto px-[16px] sm:px-[32px] py-[13px] bg-white border border-[#1e252b] text-[#1e252b] font-['Lora:Medium'] font-medium text-[13px] sm:text-[14px] uppercase tracking-wide rounded-[3px] hover:bg-[#fbf9f5] transition-colors cursor-pointer text-center"
                            >
                              ← CHANGE BANK
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                if (!netBankingCustomerId.trim() || netBankingCustomerId.trim().length < 6) {
                                  setNetBankingDetailsError("Invalid Customer ID. Please enter your valid Net Banking User ID (minimum 6 characters).");
                                  return;
                                }
                                if (!netBankingPassword || netBankingPassword.length < 6) {
                                  setNetBankingDetailsError("Invalid Password / IPIN. Please enter your Net Banking Password (minimum 6 characters).");
                                  return;
                                }
                                const cleanAcc = netBankingAccountNumber.replace(/\D/g, "");
                                if (!cleanAcc || cleanAcc.length < 9 || cleanAcc.length > 18) {
                                  setNetBankingDetailsError("Invalid Bank Account Number. Please enter a valid 9 to 18-digit bank account number.");
                                  return;
                                }

                                setNetBankingDetailsError("");
                                const newNbOtp = Math.floor(100000 + Math.random() * 900000).toString();
                                setExpectedNetBankingOtp(newNbOtp);
                                setNetBankingOtp(["", "", "", "", "", ""]);
                                setNetBankingOtpError("");
                                setOtpResendSeconds(30);
                                setNetBankingStage("bank-otp");
                                window.scrollTo({ top: 0, behavior: "smooth" });
                              }}
                              className="w-full sm:w-auto px-[16px] sm:px-[36px] py-[13px] bg-[#20242b] hover:bg-[#7c510a] text-white font-['Lora:Medium'] font-medium text-[13px] sm:text-[14px] uppercase tracking-wide rounded-[3px] transition-all duration-300 shadow-sm hover:shadow-md cursor-pointer text-center"
                            >
                              REQUEST OTP FOR TRANSACTION →
                            </button>
                          </div>
                        </div>

                      {/* RIGHT COLUMN: SUMMARY BOX */}
                      <div className="lg:col-span-5 min-w-0 bg-white border border-[#e8e4db] rounded-[4px] p-[16px] sm:p-[28px] flex flex-col gap-[24px]">
                        {/* 1. BOOKING DETAILS */}
                        <div className="border-b border-[#f0ede6] pb-[20px]">
                          <h2 className="font-['Lora:Medium'] font-medium text-[18px] text-[#1e252b] mb-[14px]">
                            1. BOOKING DETAILS
                          </h2>
                          <ul className="flex flex-col gap-[10px] text-[14px]">
                            <li className="flex items-baseline gap-[6px]">
                              <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b] shrink-0">• Experience:</span>
                              <span className="font-['Lora:Regular'] font-normal text-[14px] text-[#4f5661]">{currentExperience.displayTitle}</span>
                            </li>
                            <li className="flex items-baseline gap-[6px]">
                              <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b] shrink-0">• Dates:</span>
                              <span className="font-['Lora:Regular'] font-normal text-[14px] text-[#4f5661]">{formattedDateRange || formattedDate}</span>
                            </li>
                            <li className="flex items-baseline gap-[6px]">
                              <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b] shrink-0">• Planning For:</span>
                              <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#7c510a]">{daysCount} {daysCount === 1 ? "Day" : "Days"}</span>
                            </li>
                            <li className="flex items-baseline gap-[6px]">
                              <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b] shrink-0">• Duration:</span>
                              <span className="font-['Lora:Regular'] font-normal text-[14px] text-[#4f5661]">
                                {daysCount > 1 ? `${daysCount} Days (${currentExperience.duration})` : currentExperience.duration}
                              </span>
                            </li>
                            <li className="flex items-baseline gap-[6px]">
                              <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b] shrink-0">• Number of Guests:</span>
                              <span className="font-['Lora:Regular'] font-normal text-[14px] text-[#4f5661]">{guestCount} Guests</span>
                            </li>
                          </ul>
                        </div>

                        {/* 2. GUEST DETAILS */}
                        <div className="border-b border-[#f0ede6] pb-[20px]">
                          <h2 className="font-['Lora:Medium'] font-medium text-[18px] text-[#1e252b] mb-[14px]">
                            2. GUEST DETAILS
                          </h2>
                          <ul className="flex flex-col gap-[10px] text-[14px]">
                            <li className="flex items-baseline gap-[6px]">
                              <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b] shrink-0">• Full Name:</span>
                              <span className="font-['Lora:Regular'] font-normal text-[14px] text-[#4f5661]">{fullName || "Shiva Designer"}</span>
                            </li>
                            <li className="flex items-baseline gap-[6px]">
                              <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b] shrink-0">• Phone Number:</span>
                              <span className="font-['Lora:Regular'] font-normal text-[14px] text-[#4f5661]">{phone || "6302848001"}</span>
                            </li>
                            <li className="flex items-baseline gap-[6px]">
                              <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b] shrink-0">• Email Address:</span>
                              <span className="font-['Lora:Regular'] font-normal text-[14px] text-[#4f5661] break-all sm:break-normal">{email || "shivadesignerr@gmail.com"}</span>
                            </li>
                          </ul>
                        </div>

                        {/* 3. PRICE SUMMARY */}
                        <div className={paymentOption === "advance" ? "border-b border-[#f0ede6] pb-[20px]" : "pb-[4px]"}>
                          <h2 className="font-['Lora:Medium'] font-medium text-[18px] text-[#1e252b] mb-[14px]">
                            3. PRICE SUMMARY
                          </h2>
                          <ul className="flex flex-col gap-[10px] text-[14px]">
                            <li className="flex items-center justify-between">
                              <span className="font-['Lora:Regular'] font-normal text-[14px] text-[#1e252b]">
                                • {currentExperience.displayTitle} {daysCount > 1 ? `(${daysCount} Days × ₹${currentExperience.price.toLocaleString("en-IN")})` : ""}
                              </span>
                              <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b]">₹{basePrice.toLocaleString("en-IN")}</span>
                            </li>
                            <li className="flex items-center justify-between pt-[10px] border-t border-[#f0ede6] text-[#1e252b]">
                              <span className="font-['Lora:Medium'] font-medium text-[14px]">• TOTAL</span>
                              <span className="font-['Lora:Medium'] font-medium text-[14px]">₹{finalTotal.toLocaleString("en-IN")}</span>
                            </li>
                          </ul>
                        </div>

                        {/* 4. PAYMENT SUMMARY (If advance chosen) */}
                        {paymentOption === "advance" && (
                          <div className="pb-[4px]">
                            <h2 className="font-['Lora:Medium'] font-medium text-[18px] text-[#1e252b] mb-[14px]">
                              4. PAYMENT SUMMARY
                            </h2>
                            <ul className="flex flex-col gap-[10px] text-[14px]">
                              <li className="flex items-center justify-between">
                                <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b]">• Paying Now:</span>
                                <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b]">₹{advanceAmount.toLocaleString("en-IN")}</span>
                              </li>
                              <li className="flex items-center justify-between">
                                <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b]">• Remaining Amount:</span>
                                <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b]">₹{remainingAmount.toLocaleString("en-IN")}</span>
                              </li>
                            </ul>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  );
                })()}

                {/* SUB-PHASE 3: NET BANKING OTP VERIFICATION */}
                {netBankingStage === "bank-otp" && (
                  <div>
                    <div className="mb-[32px]">
                      <h1 className="font-['Lora:Medium'] font-medium text-[18px] text-[#1e252b] uppercase tracking-[0.03em] flex items-center gap-[10px]">
                        <span className="w-[26px] h-[26px] rounded-full border border-[#1e252b] inline-flex items-center justify-center text-[13px] font-normal shrink-0">
                          5
                        </span>
                        <span>HIGH SECURITY OTP VERIFICATION</span>
                      </h1>
                      <p className="font-['Lora:Regular'] font-normal text-[18px] text-[#5c6470] mt-[8px] leading-[1.6]">
                        {selectedBank} has sent a High Security Password (OTP) to your registered mobile number ending with <strong>•••• {phone.replace(/\D/g, "").slice(-4) || "3576"}</strong>.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-[36px] lg:gap-[48px] items-start">
                      {/* LEFT COLUMN: OTP INPUT */}
                      <div className="lg:col-span-7 flex flex-col gap-[20px]">
                        {/* Security Banner */}
                        <div className="p-[16px] bg-[#fbf9f5] border border-[#e8e4db] rounded-[4px] flex items-center justify-between">
                          <div className="flex items-center gap-[10px]">
                            <span className="text-[20px]">🛡️</span>
                            <div>
                              <p className="font-['Lora:Medium'] text-[14px] text-[#1e252b]">
                                {selectedBank} High Security Transaction
                              </p>
                              <p className="font-['Lora:Regular'] text-[12px] text-[#5c6470]">
                                Authenticate debit from A/C •••• {netBankingAccountNumber.slice(-4) || "8294"}
                              </p>
                            </div>
                          </div>
                          <span className="font-mono text-[13px] font-semibold text-[#7c510a]">
                            ₹{payableAmount.toLocaleString("en-IN")}
                          </span>
                        </div>

                        {/* Real-time SMS Dispatch Alert Card */}
                        <div className="bg-[#f0fdf4] border border-[#bbf7d0] rounded-[4px] p-[14px] flex items-start gap-[10px]">
                          <span className="text-[20px]">🏦</span>
                          <div className="flex-1">
                            <p className="text-[13px] font-['Lora:Medium'] text-[#166534]">
                              {selectedBank} High Security Alert sent to <strong>+91 •••••• {phone.replace(/\D/g, "").slice(-4) || "3576"}</strong>
                            </p>
                            <p className="text-[12px] font-['Lora:Regular'] text-[#15803d] mt-[3px]">
                              High Security OTP: <strong className="font-mono text-[14px] bg-white px-[8px] py-[2px] border border-[#86efac] rounded tracking-wider text-[#14532d]">{expectedNetBankingOtp}</strong> to authorize debit of <strong>₹{payableAmount.toLocaleString("en-IN")}</strong> to <strong>{gatewayConfig?.merchantName || "REGULA SHIVA"}</strong>.
                            </p>
                          </div>
                        </div>

                        {/* 6-Digit OTP Boxes */}
                        <div>
                          <label className="block text-[13px] font-['Lora:Medium'] text-[#1e252b] uppercase tracking-[0.02em] mb-[12px]">
                            ENTER 6-DIGIT HIGH SECURITY OTP:
                          </label>
                          <div className="flex items-center gap-[6px] sm:gap-[12px]">
                            {netBankingOtp.map((digit, idx) => (
                              <input
                                key={idx}
                                id={`nb-otp-${idx}`}
                                type="text"
                                inputMode="numeric"
                                maxLength={1}
                                value={digit}
                                onChange={(e) => handleOtpBoxChange(idx, e.target.value, netBankingOtp, setNetBankingOtp, "nb-otp")}
                                onKeyDown={(e) => handleOtpBoxKeyDown(idx, e, netBankingOtp, setNetBankingOtp, "nb-otp")}
                                onPaste={(e) => handleOtpBoxPaste(e, setNetBankingOtp, "nb-otp")}
                                className="flex-1 min-w-[36px] max-w-[50px] h-[46px] sm:h-[56px] text-center font-['Lora:SemiBold'] text-[20px] text-[#1e252b] bg-[#fdfdfd] border border-[#d9dde3] rounded-[4px] hover:border-[#7c510a] focus:outline-none focus:border-[#7c510a] focus:ring-1 focus:ring-[#7c510a] transition-all"
                              />
                            ))}
                          </div>
                          <p className="text-[12px] font-['Lora:Regular'] text-[#6b7280] mt-[8px]">
                            Enter the exact 6-digit High Security OTP sent by {selectedBank} to authenticate.
                          </p>
                        </div>

                        {/* Resend Timer */}
                        <div className="text-[13px] font-['Lora:Regular'] text-[#5c6470] flex items-center justify-between">
                          <span>Didn't receive the OTP?</span>
                          {otpResendSeconds > 0 ? (
                            <span className="text-[#8c949f]">
                              Resend in <strong className="font-mono">{otpResendSeconds}s</strong>
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                const newOtp = Math.floor(100000 + Math.random() * 900000).toString();
                                setExpectedNetBankingOtp(newOtp);
                                setOtpResendSeconds(30);
                                setNetBankingOtp(["", "", "", "", "", ""]);
                                setNetBankingOtpError("");
                              }}
                              className="text-[#20242b] hover:text-[#7c510a] font-['Lora:Medium'] hover:underline cursor-pointer transition-colors"
                            >
                              Resend OTP
                            </button>
                          )}
                        </div>

                        {netBankingOtpError && (
                          <p className="text-[13px] font-['Lora:Regular'] text-[#b91c1c] bg-[#fef2f2] border border-[#fecaca] p-[10px] rounded-[3px]">
                            {netBankingOtpError}
                          </p>
                        )}

                        {/* ACTION BUTTONS */}
                        <div className="pt-[24px] mt-[16px] border-t border-[#f0ede6] flex flex-col sm:flex-row items-center gap-[16px]">
                          <button
                            type="button"
                            onClick={() => {
                              setNetBankingStage("account-details");
                              setNetBankingOtpError("");
                            }}
                            className="w-full sm:w-auto px-[32px] py-[13px] bg-white border border-[#1e252b] text-[#1e252b] font-['Lora:Medium'] font-medium text-[14px] uppercase tracking-wide rounded-[3px] hover:bg-[#fbf9f5] transition-colors cursor-pointer text-center"
                          >
                            ← BACK TO ACCOUNT
                          </button>
                          <button
                            type="button"
                            disabled={isVerifyingNetBankingOtp}
                            onClick={() => {
                              const entered = netBankingOtp.join("");
                              if (entered.length < 6) {
                                setNetBankingOtpError("Please enter the complete 6-digit High Security OTP.");
                                return;
                              }
                              if (entered !== expectedNetBankingOtp) {
                                setNetBankingOtpError(`❌ Transaction Declined: Invalid High Security OTP entered. Please verify the 6-digit authentication code sent by ${selectedBank} and try again.`);
                                return;
                              }
                              setNetBankingOtpError("");
                              setIsVerifyingNetBankingOtp(true);
                              void completeBooking(`NB-${selectedBank.replace(/\s+/g, "").slice(0, 8).toUpperCase()}`).finally(() => {
                                setIsVerifyingNetBankingOtp(false);
                              });
                            }}
                            className="w-full sm:w-auto px-[36px] py-[13px] bg-[#20242b] hover:bg-[#7c510a] disabled:opacity-50 text-white font-['Lora:Medium'] font-medium text-[14px] uppercase tracking-wide rounded-[3px] transition-all duration-300 shadow-sm hover:shadow-md cursor-pointer text-center flex items-center justify-center gap-[8px]"
                          >
                            {isVerifyingNetBankingOtp || isCompletingBooking ? (
                              <>
                                <span className="animate-spin">⏳</span>
                                <span>AUTHORIZING WITH {selectedBank.toUpperCase()}...</span>
                              </>
                            ) : (
                              <span>AUTHORIZE &amp; PAY ₹{payableAmount.toLocaleString("en-IN")} →</span>
                            )}
                          </button>
                        </div>
                      </div>

                      {/* RIGHT COLUMN: SUMMARY BOX */}
                      <div className="lg:col-span-5 bg-white border border-[#e8e4db] rounded-[4px] p-[24px] sm:p-[28px] flex flex-col gap-[24px]">
                        {/* 1. BOOKING DETAILS */}
                        <div className="border-b border-[#f0ede6] pb-[20px]">
                          <h2 className="font-['Lora:Medium'] font-medium text-[18px] text-[#1e252b] mb-[14px]">
                            1. BOOKING DETAILS
                          </h2>
                          <ul className="flex flex-col gap-[10px] text-[14px]">
                            <li className="flex items-baseline gap-[6px]">
                              <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b] shrink-0">• Experience:</span>
                              <span className="font-['Lora:Regular'] font-normal text-[14px] text-[#4f5661]">{currentExperience.displayTitle}</span>
                            </li>
                            <li className="flex items-baseline gap-[6px]">
                              <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b] shrink-0">• Dates:</span>
                              <span className="font-['Lora:Regular'] font-normal text-[14px] text-[#4f5661]">{formattedDateRange || formattedDate}</span>
                            </li>
                            <li className="flex items-baseline gap-[6px]">
                              <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b] shrink-0">• Planning For:</span>
                              <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#7c510a]">{daysCount} {daysCount === 1 ? "Day" : "Days"}</span>
                            </li>
                            <li className="flex items-baseline gap-[6px]">
                              <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b] shrink-0">• Duration:</span>
                              <span className="font-['Lora:Regular'] font-normal text-[14px] text-[#4f5661]">
                                {daysCount > 1 ? `${daysCount} Days (${currentExperience.duration})` : currentExperience.duration}
                              </span>
                            </li>
                            <li className="flex items-baseline gap-[6px]">
                              <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b] shrink-0">• Number of Guests:</span>
                              <span className="font-['Lora:Regular'] font-normal text-[14px] text-[#4f5661]">{guestCount} Guests</span>
                            </li>
                          </ul>
                        </div>

                        {/* 2. GUEST DETAILS */}
                        <div className="border-b border-[#f0ede6] pb-[20px]">
                          <h2 className="font-['Lora:Medium'] font-medium text-[18px] text-[#1e252b] mb-[14px]">
                            2. GUEST DETAILS
                          </h2>
                          <ul className="flex flex-col gap-[10px] text-[14px]">
                            <li className="flex items-baseline gap-[6px]">
                              <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b] shrink-0">• Full Name:</span>
                              <span className="font-['Lora:Regular'] font-normal text-[14px] text-[#4f5661]">{fullName || "Shiva Designer"}</span>
                            </li>
                            <li className="flex items-baseline gap-[6px]">
                              <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b] shrink-0">• Phone Number:</span>
                              <span className="font-['Lora:Regular'] font-normal text-[14px] text-[#4f5661]">{phone || "6302848001"}</span>
                            </li>
                            <li className="flex items-baseline gap-[6px]">
                              <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b] shrink-0">• Email Address:</span>
                              <span className="font-['Lora:Regular'] font-normal text-[14px] text-[#4f5661] break-all sm:break-normal">{email || "shivadesignerr@gmail.com"}</span>
                            </li>
                          </ul>
                        </div>

                        {/* 3. PRICE SUMMARY */}
                        <div className={paymentOption === "advance" ? "border-b border-[#f0ede6] pb-[20px]" : "pb-[4px]"}>
                          <h2 className="font-['Lora:Medium'] font-medium text-[18px] text-[#1e252b] mb-[14px]">
                            3. PRICE SUMMARY
                          </h2>
                          <ul className="flex flex-col gap-[10px] text-[14px]">
                            <li className="flex items-center justify-between">
                              <span className="font-['Lora:Regular'] font-normal text-[14px] text-[#1e252b]">
                                • {currentExperience.displayTitle} {daysCount > 1 ? `(${daysCount} Days × ₹${currentExperience.price.toLocaleString("en-IN")})` : ""}
                              </span>
                              <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b]">₹{basePrice.toLocaleString("en-IN")}</span>
                            </li>
                            <li className="flex items-center justify-between pt-[10px] border-t border-[#f0ede6] text-[#1e252b]">
                              <span className="font-['Lora:Medium'] font-medium text-[14px]">• TOTAL</span>
                              <span className="font-['Lora:Medium'] font-medium text-[14px]">₹{finalTotal.toLocaleString("en-IN")}</span>
                            </li>
                          </ul>
                        </div>

                        {/* 4. PAYMENT SUMMARY (If advance chosen) */}
                        {paymentOption === "advance" && (
                          <div className="pb-[4px]">
                            <h2 className="font-['Lora:Medium'] font-medium text-[18px] text-[#1e252b] mb-[14px]">
                              4. PAYMENT SUMMARY
                            </h2>
                            <ul className="flex flex-col gap-[10px] text-[14px]">
                              <li className="flex items-center justify-between">
                                <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b]">• Paying Now:</span>
                                <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b]">₹{advanceAmount.toLocaleString("en-IN")}</span>
                              </li>
                              <li className="flex items-center justify-between">
                                <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b]">• Remaining Amount:</span>
                                <span className="font-['Lora:Medium'] font-medium text-[14px] text-[#1e252b]">₹{remainingAmount.toLocaleString("en-IN")}</span>
                              </li>
                            </ul>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            <p className="mt-[24px] pt-[16px] border-t border-[#f0ede6] text-[12px] font-['Lora:Regular'] text-[#5c6470] flex items-center gap-[6px]">
              <span>🔒</span>
              <span>256-bit encrypted secure payment processing for GVK Resorts Private Limited.</span>
            </p>
          </div>
        )}
      </main>

      {/* UPI WAITING FOR APPROVAL MODAL */}
      {isUpiWaitingModalOpen && (
        <div className="fixed inset-0 bg-[#121519]/75 backdrop-blur-xs flex items-start justify-center p-4 sm:p-6 z-[20000] overflow-y-auto">
          <div className="bg-white rounded-[6px] max-w-[460px] w-full p-[28px] sm:p-[36px] text-center shadow-2xl animate-in fade-in zoom-in-95 duration-200 my-auto">
            <div className="w-[56px] h-[56px] rounded-full bg-[#faf5eb] border border-[#7c510a] text-[#7c510a] flex items-center justify-center mx-auto mb-[16px] text-[26px] animate-pulse">
              📲
            </div>
            
            <h3 className="font-['Playfair_Display:Medium'] text-[22px] text-[#1e252b] mb-[6px]">
              Waiting for Approval in {selectedUpiApp === "phonepe" ? "PhonePe" : selectedUpiApp === "gpay" ? "Google Pay" : "Paytm"}
            </h3>
            
            <p className="font-['Lora:Regular'] text-[14px] text-[#5c6470] mb-[20px] leading-[1.6]">
              A payment request of <strong className="text-[#1e252b]">₹{payableAmount.toLocaleString("en-IN")}</strong> has been initiated. Open your app and approve the request to finalize your booking.
            </p>

            <div className="bg-[#fbf9f5] border border-[#e8e4db] rounded-[4px] p-[14px] text-left text-[13px] font-['Lora:Regular'] text-[#4f5661] mb-[22px] flex flex-col gap-[6px]">
              <div className="flex justify-between">
                <span>Merchant:</span>
                <span className="font-medium text-[#1e252b]">GVK Resorts</span>
              </div>
              <div className="flex justify-between">
                <span>UPI Reference:</span>
                <span className="font-mono text-[#7c510a]">UPI-{Math.floor(10000000 + Math.random() * 90000000)}</span>
              </div>
              <div className="flex justify-between">
                <span>Amount:</span>
                <span className="font-semibold text-[#1e252b]">₹{payableAmount.toLocaleString("en-IN")}</span>
              </div>
            </div>

            <div className="flex flex-col gap-[10px]">
              <button
                type="button"
                disabled={isCompletingBooking}
                onClick={() => {
                  void completeBooking(`UPI-${(selectedUpiApp || "APP").toUpperCase()}`);
                }}
                className="w-full py-[12px] bg-[#20242b] hover:bg-[#7c510a] disabled:opacity-60 text-white font-['Lora:Medium'] font-medium text-[14px] uppercase tracking-wide rounded-[3px] transition-all cursor-pointer shadow-sm"
              >
                {isCompletingBooking
                  ? "CONFIRMING BOOKING..."
                  : `I HAVE APPROVED IN ${selectedUpiApp === "phonepe" ? "PHONEPE" : selectedUpiApp === "gpay" ? "GOOGLE PAY" : "PAYTM"} →`}
              </button>

              <button
                type="button"
                onClick={() => setIsUpiWaitingModalOpen(false)}
                className="w-full py-[10px] text-[#20242b] hover:text-[#7c510a] font-['Lora:Medium'] font-medium text-[13px] transition-colors cursor-pointer"
              >
                Cancel and try another payment method
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CONFIRMATION / PAYMENT RECEIPT MODAL (Step 6) */}
      {bookingStep === 6 && (
        <div
          className="fixed inset-0 z-[20000] bg-[#121519]/75 backdrop-blur-xs flex items-start justify-center p-3 sm:p-6 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="booking-confirmed-title"
        >
          <div className="bg-white border border-[#e5dfd2] rounded-[8px] max-w-[580px] w-full overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200 my-auto">
            {/* Header Strip */}
            <div className="bg-[#faf7f0] border-b border-[#ebe5d8] px-5 sm:px-8 pt-6 pb-5 text-center">
              <div className="w-[52px] h-[52px] rounded-full bg-[#166534]/10 text-[#166534] border border-[#166534]/25 flex items-center justify-center mx-auto mb-3">
                <CheckCircle2 className="size-7" strokeWidth={2} />
              </div>

              <p className="font-['Lora:SemiBold'] font-semibold text-[11px] uppercase tracking-[0.16em] text-[#7c510a] m-0 mb-1.5">
                Booking Confirmed
              </p>

              <h2
                id="booking-confirmed-title"
                className="font-['Playfair_Display:Medium'] text-[24px] sm:text-[28px] leading-[1.2] text-[#20242b] m-0 mb-2"
              >
                Payment Successful
              </h2>

              <p className="font-['Lora:Regular'] text-[13.5px] sm:text-[14px] text-[#5c6470] m-0 mb-4 leading-[1.55] max-w-[46ch] mx-auto">
                Thank you, <strong className="text-[#20242b]">{fullName || "Guest"}</strong>. Your reservation for{" "}
                <strong className="text-[#20242b]">{currentExperience.displayTitle}</strong> ({daysCount}{" "}
                {daysCount === 1 ? "Day" : "Days"}) is confirmed.
              </p>

              <div className="inline-flex items-center gap-2 bg-white border border-[#e2dacb] rounded-full px-4 py-1.5 shadow-2xs">
                <span className="font-['Lora:Regular'] text-[12px] text-[#5c6470]">Confirmation Ref:</span>
                <span className="font-mono font-bold text-[13.5px] text-[#7c510a] tracking-wide">
                  {confirmedBookingRef || `GVK-2026-${Math.floor(10000 + Math.random() * 90000)}`}
                </span>
              </div>
            </div>

            {/* Body */}
            <div className="px-5 sm:px-8 py-5 space-y-4">
              {/* Clean Receipt Card */}
              <div className="bg-[#faf9f5] border border-[#e8e2d5] rounded-[6px] divide-y divide-[#ede8dc] text-[13px] font-['Lora:Regular'] text-[#5c6470]">
                <div className="flex items-start justify-between gap-4 px-4 py-2.5">
                  <span className="shrink-0">Dates &amp; Stay</span>
                  <span className="font-semibold text-[#20242b] text-right">
                    {formattedDateRange || formattedDate} ({daysCount} {daysCount === 1 ? "Day" : "Days"})
                  </span>
                </div>
                <div className="flex items-start justify-between gap-4 px-4 py-2.5">
                  <span className="shrink-0">Experience</span>
                  <span className="font-semibold text-[#20242b] text-right">
                    {currentExperience.displayTitle} • {daysCount > 1 ? `${daysCount} Days` : currentExperience.duration}
                  </span>
                </div>
                <div className="flex items-start justify-between gap-4 px-4 py-2.5">
                  <span className="shrink-0">Guests</span>
                  <span className="font-semibold text-[#20242b] text-right">{guestCount} Guests</span>
                </div>
                <div className="flex items-start justify-between gap-4 px-4 py-2.5">
                  <span className="shrink-0">Guest Details</span>
                  <span className="text-[#20242b] text-right break-words">
                    {fullName || "Guest"} • {phone || "+91 63028 48001"}
                  </span>
                </div>
                <div className="flex items-start justify-between gap-4 px-4 py-2.5">
                  <span className="shrink-0">Payment Method</span>
                  <span className="font-semibold text-[#20242b] text-right">
                    {paymentMethod === "razorpay" || confirmedBookingData?.paymentMethod === "razorpay"
                      ? "Razorpay Checkout"
                      : paymentMethod === "upi"
                      ? `UPI (${selectedUpiApp === "phonepe" ? "PhonePe" : selectedUpiApp === "gpay" ? "Google Pay" : selectedUpiApp === "paytm" ? "Paytm" : "QR Scan"})`
                      : paymentMethod === "card"
                      ? `Card (•••• ${cardNumber.replace(/\D/g, "").slice(-4) || "4242"})`
                      : `Net Banking (${selectedBank})`}
                  </span>
                </div>
                <div className="flex items-start justify-between gap-4 px-4 py-2.5">
                  <span className="shrink-0">Transaction ID</span>
                  <span className="font-mono text-[12px] text-[#20242b] text-right break-all">
                    {confirmedTxnId || `TXN-${paymentMethod.toUpperCase()}-84920194`}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-4 px-4 py-2.5">
                  <span className="shrink-0 font-medium text-[#20242b]">Amount Paid</span>
                  <span className="font-bold text-[#166534] text-[15px] tabular-nums">
                    ₹{payableAmount.toLocaleString("en-IN")}
                  </span>
                </div>
                {paymentOption === "advance" && (
                  <div className="flex items-center justify-between gap-4 px-4 py-2.5 bg-[#faf5eb] text-[#7c510a]">
                    <span className="shrink-0 font-medium">Balance Due at Resort</span>
                    <span className="font-semibold tabular-nums">₹{remainingAmount.toLocaleString("en-IN")}</span>
                  </div>
                )}
                <div className="flex items-center justify-between gap-4 px-4 py-2.5">
                  <span className="shrink-0">Status</span>
                  <span className="inline-flex items-center gap-1.5 text-[#166534] font-semibold text-[12.5px] bg-[#166534]/10 px-2.5 py-0.5 rounded-full">
                    <Check className="size-3.5" strokeWidth={2.5} />
                    <span>Confirmed</span>
                  </span>
                </div>
              </div>

              {/* WhatsApp & Resort Contact Card */}
              <div className="bg-[#f3faf5] border border-[#bbf7d0] rounded-[6px] p-4">
                <div className="flex items-start gap-3 mb-3">
                  <div className="w-[34px] h-[34px] rounded-full bg-[#16a34a] text-white flex items-center justify-center shrink-0">
                    <MessageCircle className="size-4.5" strokeWidth={2.2} />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-['Lora:SemiBold'] font-semibold text-[14.5px] text-[#14532d] m-0">
                        Send Summary on WhatsApp
                      </h3>
                      <span className="text-[11px] font-medium text-[#15803d] bg-[#dcfce7] px-2 py-0.5 rounded-full">
                        Recommended
                      </span>
                    </div>
                    <p className="font-['Lora:Regular'] text-[12.5px] text-[#166534] m-0 mt-1 leading-[1.45]">
                      Share your booking confirmation with our resort desk at <strong>+91 63028 48001</strong> for smooth check-in.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <a
                    href={bookingWhatsAppUrl || getBookingWhatsAppUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-[42px] px-4 bg-[#16a34a] hover:bg-[#15803d] text-white font-['Lora:SemiBold'] font-semibold text-[12.5px] uppercase tracking-[0.06em] rounded-[4px] transition-colors no-underline inline-flex items-center justify-center gap-2 whitespace-nowrap shadow-xs"
                  >
                    <MessageCircle className="size-4 shrink-0" />
                    <span>Send on WhatsApp</span>
                  </a>
                  <a
                    href="tel:+916302848001"
                    className="h-[42px] px-4 bg-[#20242b] hover:bg-[#7c510a] text-white font-['Lora:Medium'] font-medium text-[12.5px] uppercase tracking-[0.06em] rounded-[4px] transition-colors no-underline inline-flex items-center justify-center gap-2 whitespace-nowrap shadow-xs"
                  >
                    <Phone className="size-4 shrink-0" />
                    <span>Call +91 63028 48001</span>
                  </a>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={async () => {
                    const paymentLabel =
                      confirmedBookingData?.paymentMethod === "razorpay"
                        ? "Razorpay Checkout"
                        : paymentMethod === "upi"
                        ? `UPI (${selectedUpiApp === "phonepe" ? "PhonePe" : selectedUpiApp === "gpay" ? "Google Pay" : selectedUpiApp === "paytm" ? "Paytm" : "QR Scan"})`
                        : paymentMethod === "card"
                        ? `Card (•••• ${cardNumber.replace(/\D/g, "").slice(-4) || "4242"})`
                        : `Net Banking (${selectedBank})`;
                    const downloaded = await downloadBookingReceiptPdf({
                      bookingRef: confirmedBookingRef || "GVK-RESORTS-RECEIPT",
                      transactionId: confirmedTxnId || `TXN-${paymentMethod.toUpperCase()}`,
                      guestName: fullName || "Guest",
                      phone: phone || "+91 63028 48001",
                      email: email || "",
                      experienceTitle: currentExperience.displayTitle,
                      durationLabel: daysCount > 1 ? `${daysCount} Days` : currentExperience.duration,
                      stayDates: formattedDateRange || formattedDate || "Selected Date",
                      daysCount,
                      guestCount,
                      paymentMethodLabel: paymentLabel,
                      payableAmount,
                      remainingAmount,
                      paymentOption,
                    });
                    if (!downloaded) {
                      window.print();
                    }
                  }}
                  className="h-[42px] px-3 bg-[#20242b] hover:bg-[#7c510a] text-white font-['Lora:Medium'] font-medium text-[12.5px] uppercase tracking-[0.06em] rounded-[4px] transition-colors cursor-pointer inline-flex items-center justify-center gap-2 whitespace-nowrap"
                >
                  <Download className="size-4 shrink-0" />
                  <span>Save Receipt</span>
                </button>
                <a
                  href="/"
                  className="h-[42px] px-3 border border-[#20242b] text-[#20242b] hover:bg-[#faf7f0] font-['Lora:Medium'] font-medium text-[12.5px] uppercase tracking-[0.06em] rounded-[4px] no-underline transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap"
                >
                  <Home className="size-4 shrink-0" />
                  <span>Return Home</span>
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setPaymentFailureInfo(null);
                    setRazorpayNotice("");
                    setBookingStep(1);
                    setCardNumber("");
                    setCardExpiry("");
                    setCardCvv("");
                    setCardOtp(["", "", "", "", "", ""]);
                    setNetBankingOtp(["", "", "", "", "", ""]);
                  }}
                  className="h-[42px] px-3 border border-[#d9dde3] text-[#4f5661] hover:text-[#20242b] hover:border-[#20242b] hover:bg-[#faf7f0] font-['Lora:Medium'] font-medium text-[12.5px] uppercase tracking-[0.06em] rounded-[4px] transition-colors cursor-pointer inline-flex items-center justify-center gap-2 whitespace-nowrap"
                >
                  <Plus className="size-4 shrink-0" />
                  <span>New Booking</span>
                </button>
              </div>

              {/* Footer Info */}
              <div className="pt-3 border-t border-[#ede8dc] flex flex-col sm:flex-row items-center justify-between gap-1.5 text-center sm:text-left">
                <span className="text-[11.5px] font-['Lora:Regular'] text-[#737373]">
                  Reservation securely recorded with GVK Resorts
                </span>
                <a
                  href="tel:+916302848001"
                  className="text-[11.5px] font-['Lora:Medium'] text-[#7c510a] hover:underline no-underline"
                >
                  Need help? +91 63028 48001
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PAYMENT VERIFYING TRANSITION OVERLAY */}
      {isCompletingBooking && bookingStep !== 6 && bookingStep !== 7 && (
        <div
          className="fixed inset-0 z-[20001] bg-[#121519]/70 backdrop-blur-xs flex items-center justify-center p-4"
          role="status"
          aria-live="polite"
        >
          <div className="bg-white border border-[#e5dfd2] rounded-[8px] max-w-[380px] w-full px-6 py-7 text-center shadow-2xl">
            <div className="w-[48px] h-[48px] rounded-full bg-[#faf7f0] border border-[#e2dacb] text-[#7c510a] flex items-center justify-center mx-auto mb-3 animate-pulse">
              <ShieldCheck className="size-6" />
            </div>
            <h3 className="font-['Playfair_Display:Medium'] text-[22px] text-[#20242b] m-0 mb-1.5">
              Confirming Your Booking
            </h3>
            <p className="font-['Lora:Regular'] text-[13.5px] text-[#5c6470] m-0">
              Verifying your payment and locking your dates...
            </p>
          </div>
        </div>
      )}

      {/* PAYMENT FAILED / TRY AGAIN MODAL (Step 7) */}
      {bookingStep === 7 && (
        <div
          className="fixed inset-0 z-[20000] bg-[#121519]/75 backdrop-blur-xs flex items-start justify-center p-3 sm:p-6 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="booking-failed-title"
        >
          <div className="bg-white border border-[#f2d7d7] rounded-[8px] max-w-[560px] w-full overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200 my-auto">
            {/* Header Strip */}
            <div className="bg-[#fdf6f6] border-b border-[#f3e1e1] px-5 sm:px-8 pt-6 pb-5 text-center">
              <div className="w-[54px] h-[54px] rounded-full bg-[#b91c1c]/10 text-[#b91c1c] border border-[#b91c1c]/25 flex items-center justify-center mx-auto mb-3">
                <AlertCircle className="size-7" strokeWidth={2} />
              </div>

              <p className="font-['Lora:SemiBold'] font-semibold text-[11px] uppercase tracking-[0.16em] text-[#b91c1c] m-0 mb-1.5">
                Payment Failed
              </p>

              <h2
                id="booking-failed-title"
                className="font-['Playfair_Display:Medium'] text-[24px] sm:text-[28px] leading-[1.2] text-[#20242b] m-0 mb-2"
              >
                Booking Could Not Be Completed
              </h2>

              <p className="font-['Lora:Regular'] text-[13.5px] sm:text-[14px] text-[#5c6470] m-0 leading-[1.55] max-w-[46ch] mx-auto">
                {paymentFailureInfo?.reason ||
                  "We could not complete your Razorpay payment. No reservation was confirmed."}
              </p>
            </div>

            {/* Body */}
            <div className="px-5 sm:px-8 py-5 space-y-4">
              <div className="bg-[#faf9f5] border border-[#e8e2d5] rounded-[6px] divide-y divide-[#ede8dc] text-[13px] font-['Lora:Regular'] text-[#5c6470]">
                <div className="flex items-start justify-between gap-4 px-4 py-2.5">
                  <span className="shrink-0">Experience</span>
                  <span className="font-semibold text-[#20242b] text-right">
                    {currentExperience.displayTitle} ({daysCount} {daysCount === 1 ? "Day" : "Days"})
                  </span>
                </div>
                <div className="flex items-start justify-between gap-4 px-4 py-2.5">
                  <span className="shrink-0">Selected Dates</span>
                  <span className="font-semibold text-[#20242b] text-right">
                    {formattedDateRange || formattedDate || selectedDate}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-4 px-4 py-2.5">
                  <span className="shrink-0">Attempted Amount</span>
                  <span className="font-bold text-[#20242b] text-[15px] tabular-nums">
                    ₹{(paymentFailureInfo?.amount || payableAmount).toLocaleString("en-IN")}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-4 px-4 py-2.5">
                  <span className="shrink-0">Booking Status</span>
                  <span className="inline-flex items-center gap-1.5 text-[#b91c1c] font-semibold text-[12.5px] bg-[#b91c1c]/10 px-2.5 py-0.5 rounded-full">
                    <span>Not Confirmed</span>
                  </span>
                </div>
                {(paymentFailureInfo?.code || paymentFailureInfo?.orderId || paymentFailureInfo?.paymentId) && (
                  <div className="flex items-start justify-between gap-4 px-4 py-2.5">
                    <span className="shrink-0">Gateway Reference</span>
                    <span className="font-mono text-[11.5px] text-[#4f5661] text-right break-all">
                      {[paymentFailureInfo?.code, paymentFailureInfo?.paymentId || paymentFailureInfo?.orderId]
                        .filter(Boolean)
                        .join(" • ")}
                    </span>
                  </div>
                )}
              </div>

              <div className="bg-[#fef3c7] border border-[#f59e0b]/50 border-l-4 border-l-[#b45309] rounded-[6px] px-4 py-3 text-[13px] sm:text-[13.5px] font-sans font-medium text-[#451a03] leading-[1.55]">
                No booking has been reserved or charged. If any amount was debited from your bank/UPI account, it will be automatically refunded within 5–7 business days.
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                <button
                  type="button"
                  disabled={isRazorpayLoading || isOrderCreating}
                  onClick={() => {
                    void handleOpenRazorpayCheckout();
                  }}
                  className="h-[44px] px-4 bg-[#20242b] hover:bg-[#7c510a] disabled:opacity-60 text-white font-['Lora:SemiBold'] font-semibold text-[12.5px] uppercase tracking-[0.06em] rounded-[4px] transition-colors cursor-pointer inline-flex items-center justify-center gap-2 whitespace-nowrap shadow-xs"
                >
                  <RotateCcw className={`size-4 shrink-0 ${isRazorpayLoading ? "animate-spin" : ""}`} />
                  <span>{isRazorpayLoading ? "Opening Razorpay..." : "Try Payment Again"}</span>
                </button>
                <button
                  type="button"
                  disabled={isRazorpayLoading}
                  onClick={() => {
                    setPaymentFailureInfo(null);
                    setRazorpayNotice("");
                    setBookingStep(3);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="h-[44px] px-4 border border-[#20242b] text-[#20242b] hover:bg-[#faf7f0] font-['Lora:Medium'] font-medium text-[12.5px] uppercase tracking-[0.06em] rounded-[4px] transition-colors cursor-pointer inline-flex items-center justify-center gap-2 whitespace-nowrap"
                >
                  <ArrowLeft className="size-4 shrink-0" />
                  <span>Change Payment Option</span>
                </button>
              </div>

              <div className="pt-3 border-t border-[#ede8dc] flex flex-col sm:flex-row items-center justify-between gap-1.5 text-center sm:text-left">
                <span className="text-[11.5px] font-['Lora:Regular'] text-[#737373]">
                  Need assistance? Call or WhatsApp our resort desk
                </span>
                <a
                  href="tel:+916302848001"
                  className="text-[11.5px] font-['Lora:Medium'] text-[#7c510a] hover:underline no-underline"
                >
                  +91 63028 48001
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CONFIRMED BOOKINGS DATABASE INSPECTION MODAL */}
      {showAllBookingsModal && (
        <div className="fixed inset-0 bg-[#121519]/75 backdrop-blur-xs flex items-start justify-center p-4 sm:p-6 z-[20000] overflow-y-auto">
          <div className="bg-white rounded-[6px] max-w-[850px] w-full p-[24px] sm:p-[32px] text-left shadow-2xl animate-in fade-in zoom-in-95 duration-200 my-auto max-h-[90vh] flex flex-col">
            <div className="flex items-start justify-between pb-[16px] border-b border-[#e8e4db] mb-[20px]">
              <div>
                <h3 className="font-['Lora:SemiBold'] font-semibold text-[20px] text-[#1e252b]">
                  Confirmed Resort Bookings Database
                </h3>
                <p className="font-['Lora:Regular'] text-[13px] text-[#5c6470] mt-[4px]">
                  Live reservations verified and saved in <code className="bg-[#f3f4f6] px-1 py-0.5 rounded text-[12px]">data/bookings.json</code>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAllBookingsModal(false)}
                className="text-[#6b7280] hover:text-[#1e252b] text-[22px] font-bold p-1 leading-none cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="overflow-y-auto flex-1 pr-[4px]">
              {isLoadingBookings ? (
                <div className="py-[40px] text-center text-[#5c6470] font-['Lora:Regular']">
                  <span className="inline-block animate-spin mr-2">⏳</span>
                  Loading bookings from server database...
                </div>
              ) : allBookingsList.length === 0 ? (
                <div className="py-[40px] text-center text-[#5c6470] font-['Lora:Regular']">
                  No confirmed bookings found in database yet.
                </div>
              ) : (
                <div className="flex flex-col gap-[14px]">
                  {allBookingsList.map((bkg: any) => (
                    <div
                      key={bkg.id || bkg.bookingRef}
                      className="border border-[#e8e4db] rounded-[4px] p-[16px] bg-[#fbf9f5] flex flex-col sm:flex-row justify-between gap-[12px] text-[13px] font-['Lora:Regular']"
                    >
                      <div className="flex flex-col gap-[4px]">
                        <div className="flex items-center gap-[8px]">
                          <span className="font-mono font-bold text-[#7c510a] text-[14px]">
                            {bkg.bookingRef}
                          </span>
                          <span className="px-[8px] py-[2px] bg-[#dcfce7] text-[#166534] rounded-full text-[11px] font-semibold">
                            ✓ {bkg.status || "confirmed"}
                          </span>
                        </div>
                        <p className="text-[#1e252b] font-medium text-[14px]">
                          {bkg.guestName} ({bkg.phone})
                        </p>
                        <p className="text-[#5c6470] text-[12px]">
                          {bkg.email} • {bkg.guestCount} Guests
                        </p>
                        <p className="text-[#1e252b]">
                          {bkg.experienceTitle} • {bkg.formattedDate || bkg.date} {bkg.duration ? `(${bkg.duration})` : ""}
                        </p>
                      </div>

                      <div className="sm:text-right flex flex-col justify-between gap-[6px]">
                        <div>
                          <p className="text-[#166534] font-bold text-[16px]">
                            ₹{Number(bkg.amountPaid || 0).toLocaleString("en-IN")}
                          </p>
                          <p className="text-[#7c510a] text-[11px] uppercase tracking-wider font-semibold">
                            {bkg.paymentOption === "advance" ? "Advance Payment" : "Full Payment"}
                          </p>
                        </div>
                        <div className="text-[11px] text-[#6b7280]">
                          <p className="font-mono">{bkg.transactionId}</p>
                          <p>{bkg.createdAt ? new Date(bkg.createdAt).toLocaleString("en-IN") : ""}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="pt-[16px] mt-[16px] border-t border-[#e8e4db] flex justify-between items-center">
              <button
                type="button"
                onClick={handleViewAllBookings}
                className="px-[16px] py-[8px] bg-white border border-[#1e252b] text-[#1e252b] font-['Lora:Medium'] text-[13px] rounded-[3px] hover:bg-[#fbf9f5] cursor-pointer"
              >
                🔄 Refresh
              </button>
              <button
                type="button"
                onClick={() => setShowAllBookingsModal(false)}
                className="px-[24px] py-[8px] bg-[#20242b] hover:bg-[#7c510a] text-white font-['Lora:Medium'] text-[13px] rounded-[3px] cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. FOOTER (Matching dark aesthetic of GVK Resorts) */}
      <Footer className="relative" />
    </div>
  );
}
