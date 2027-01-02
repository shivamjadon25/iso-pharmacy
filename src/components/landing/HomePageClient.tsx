"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Layers,
  QrCode,
  Lock,
  Clock,
  ArrowRight,
  Globe,
  SlidersHorizontal,
  ClipboardEdit,
  Upload,
  FileSpreadsheet,
  Menu,
  X,
} from "lucide-react";
import {
  DashboardShowcase,
  TemplateGallerySection,
} from "@/components/landing/LandingShowcase";
import { MandateScanViewer } from "@/components/landing/MandateScanViewer";
import { PricingSection, type PublicPlanItem } from "@/components/landing/PricingSection";
import { LanguageSwitcher, usePlatformLang } from "@/components/landing/PlatformLangContext";
import { ThemeSwitcher } from "@/components/landing/ThemeContext";

interface OfferItem {
  _id: string;
  title: string;
  badgeText: string;
  description: string;
  validUntil: string;
  ctaLabel: string;
  ctaHref: string;
  showOnLanding: boolean;
  showOnPricing: boolean;
}

function ScaledDashboardPreview() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.6);
  const [innerHeight, setInnerHeight] = useState(560);
  const BASE_WIDTH = 940;

  useEffect(() => {
    const wrap = wrapRef.current;
    const inner = innerRef.current;
    if (!wrap || !inner) return;

    const update = () => {
      const w = wrap.clientWidth;
      if (w > 0) setScale(Math.min(1, w / BASE_WIDTH));
      const h = inner.scrollHeight;
      if (h > 0) setInnerHeight(h);
    };

    update();
    const ro = new ResizeObserver(update);
    ro.observe(wrap);
    ro.observe(inner);
    return () => ro.disconnect();
  }, []);

  return (
    <div
      ref={wrapRef}
      style={{ height: `${Math.round(innerHeight * scale)}px` }}
      className="relative w-full overflow-hidden rounded-2xl border border-slate-200/90 bg-[#f4fbf9] shadow-[0_14px_40px_-20px_rgba(7,52,49,0.22)]"
    >
      <div
        ref={innerRef}
        style={{
          width: `${BASE_WIDTH}px`,
          transform: `scale(${scale})`,
          transformOrigin: "top left",
        }}
        className="absolute left-0 top-0"
      >
        <DashboardShowcase />
      </div>
    </div>
  );
}

export function HomePageClient({
  plans,
  offers,
}: {
  plans: readonly PublicPlanItem[];
  offers: readonly OfferItem[];
}) {
  const { lang, t } = usePlatformLang();
  const isHi = lang === "hi";
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [headlineIdx, setHeadlineIdx] = useState(0);
  const [headlineVisible, setHeadlineVisible] = useState(true);

  const heroLines = [
    {
      en: "Take your pharmacy online. Manage it with ease.",
      hi: "अपनी फार्मेसी को ऑनलाइन लाएँ। आसानी से चलाएँ।",
    },
    {
      en: "UPFSDA mandate ready. Website & QR made simple.",
      hi: "यूपी एफएसडीए आदेश के लिए वेबसाइट और QR, बिल्कुल आसान।",
    },
    {
      en: "No tech skills needed. We set it all up for you.",
      hi: "कोई तकनीकी ज्ञान ज़रूरी नहीं। पूरा सेटअप हम करते हैं।",
    },
    {
      en: "Update your medicine stock in just a few clicks.",
      hi: "अपना दवा स्टॉक बस कुछ ही क्लिक में अपडेट करें।",
    },
    {
      en: "Customers scan your counter QR and find you fast.",
      hi: "ग्राहक आपका काउंटर QR स्कैन कर सीधे वेबसाइट देखें।",
    },
    {
      en: "Retail store or hospital pharmacy, we cover both.",
      hi: "रिटेल स्टोर हो या अस्पताल फार्मेसी, दोनों के लिए तैयार।",
    },
  ];

  useEffect(() => {
    let swapTimer: number | undefined;
    const timer = window.setInterval(() => {
      setHeadlineVisible(false);
      swapTimer = window.setTimeout(() => {
        setHeadlineIdx((i) => (i + 1) % 6);
        setHeadlineVisible(true);
      }, 500);
    }, 7000);
    return () => {
      window.clearInterval(timer);
      if (swapTimer) window.clearTimeout(swapTimer);
    };
  }, []);

  const stats = [
    { value: "20", label: t("Website Designs", "वेबसाइट डिज़ाइन"), href: "#templates" },
    { value: t("30 min", "30 मिनट"), label: t("Website Setup Time", "सेटअप समय") },
    { value: "ENG / हिंदी", label: t("English & Hindi Sites", "अंग्रेज़ी व हिंदी वेबसाइट") },
    { value: t("Counter QR", "काउंटर QR"), label: t("Print & Paste Poster", "प्रिंट कर चिपकाने वाला पोस्टर") },
  ];

  const features = [
    {
      icon: Lock,
      tone: "bg-[#dcf5b0] text-[#073431]",
      title: t("Your Own Private Account", "आपका अलग सुरक्षित खाता"),
      desc: t(
        "Only you and your staff can manage your shop's medicines. Your data stays completely safe and separate.",
        "सिर्फ आप और आपका स्टाफ ही आपकी दवाइयाँ बदल सकते हैं। आपका पूरा डेटा पूरी तरह सुरक्षित रहता है।"
      ),
    },
    {
      icon: Layers,
      tone: "bg-[#a8ded6] text-[#073431]",
      title: t("Edit First, Publish When Ready", "पहले बदलें, तैयार होने पर लाइव करें"),
      desc: t(
        "Update prices or stock privately anytime. Customers only see the new list when you click Publish.",
        "कीमतें या स्टॉक आराम से अपडेट करें। ग्राहक केवल तभी देखेंगे जब आप 'पब्लिश' दबाएँगे।"
      ),
    },
    {
      icon: SlidersHorizontal,
      tone: "bg-[#c9c8fb] text-[#073431]",
      title: t("We Set It Up For You", "पूरा सेटअप हम करके देते हैं"),
      desc: t(
        "Just share your shop details and photos. We handle the design, colours, Hindi/English text, and launch.",
        "बस अपनी दुकान की जानकारी व फोटो भेजें। डिज़ाइन, रंग, भाषा और लाइव करने का काम हम करते हैं।"
      ),
    },
    {
      icon: Globe,
      tone: "bg-[#fbc4c4] text-[#073431]",
      title: t("Your Own Website Link", "आपकी दुकान का अपना वेब लिंक"),
      desc: t(
        "Get a clean link for your medical store to share easily on WhatsApp, Google Maps, and bills.",
        "अपनी मेडिकल शॉप का आसान लिंक पाएँ जिसे आप WhatsApp, Google Maps और बिल पर साझा कर सकें।"
      ),
    },
    {
      icon: QrCode,
      tone: "bg-[#dcf5b0] text-[#073431]",
      title: t("Ready-to-Print Counter QR", "प्रिंट करने के लिए तैयार QR पोस्टर"),
      desc: t(
        "Download a clean poster and place it at your counter so customers can scan and view your website.",
        "तैयार पोस्टर डाउनलोड करके काउंटर पर लगाएँ ताकि ग्राहक स्कैन कर के आपकी वेबसाइट देख सकें।"
      ),
    },
    {
      icon: Clock,
      tone: "bg-[#a8ded6] text-[#073431]",
      title: t("Quick 30-Minute Setup", "सिर्फ 30 मिनट में चालू"),
      desc: t(
        "Simple forms for both retail stores and hospital pharmacies, no computer expertise needed.",
        "रिटेल और अस्पताल फार्मेसी दोनों के लिए आसान सेटअप, किसी तकनीकी जानकारी की ज़रूरत नहीं।"
      ),
    },
  ];

  const steps = [
    {
      step: "01",
      title: t("Pick Pharmacy Type", "फार्मेसी का प्रकार चुनें"),
      desc: t(
        "Choose Normal Retail Medical Shop or Hospital Pharmacy. Your onboarding form adapts automatically.",
        "रिटेल मेडिकल स्टोर या अस्पताल फार्मेसी चुनें। आपका रजिस्ट्रेशन फॉर्म अपने-आप बदल जाएगा।"
      ),
    },
    {
      step: "02",
      title: t("Style, Language & Domain", "डिज़ाइन, भाषा और डोमेन"),
      desc: t(
        "Select from 20 modern templates, English or Hindi, owner & shop photos, and your own custom domain.",
        "20 आधुनिक डिज़ाइन में से चुनें, अंग्रेज़ी या हिंदी भाषा, मालिक व दुकान की फोटो लगाएँ।"
      ),
    },
    {
      step: "03",
      title: t("Publish Stock Snapshots", "स्टॉक सूची पब्लिश करें"),
      desc: t(
        "Update daily internal stock privately and publish clean, timestamped medicine catalogues whenever ready.",
        "अपना दैनिक स्टॉक निजी रखें और जब तैयार हों तो एक क्लिक में ताज़ा दवाइयों की सूची लाइव करें।"
      ),
    },
  ];

  return (
    <div className="min-h-screen overflow-x-clip bg-white text-slate-900">
      {/* Minimal Sticky Header */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white shadow-xs">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-2.5 sm:gap-4 sm:px-6 sm:py-3">
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <img
              src="/brand/isopharmacy-logo.jpg"
              alt="IsoPharmacy"
              className="h-7 sm:h-10 w-auto object-contain mix-blend-multiply"
            />
          </Link>

          <nav className="hidden items-center gap-6 text-sm font-medium text-slate-600 lg:flex">
            <a href="#mandate-order" className="hover:text-[#073431] transition-colors">
              {t("Order 838", "आदेश 838")}
            </a>
            <a href="#dashboard" className="hover:text-[#073431] transition-colors">
              {t("Dashboard", "डैशबोर्ड")}
            </a>
            <a href="#features" className="hover:text-[#073431] transition-colors">
              {t("Features", "सुविधाएँ")}
            </a>
            <a href="#templates" className="hover:text-[#073431] transition-colors">
              {t("Templates", "डिज़ाइन")}
            </a>
            <a href="#pricing" className="hover:text-[#073431] transition-colors">
              {t("Pricing", "कीमत")}
            </a>
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <ThemeSwitcher />
            <LanguageSwitcher />
            <Link
              href="/login"
              className="hidden rounded-full px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 transition-colors sm:inline-flex sm:px-4 sm:text-sm"
            >
              {t("Sign In", "लॉगिन")}
            </Link>
            <Link
              href="/register"
              className="inline-flex h-8 sm:h-10 items-center gap-1 rounded-full bg-[#073431] px-3 sm:px-5 text-[11px] sm:text-sm font-semibold text-white shadow-sm hover:opacity-90 transition-opacity whitespace-nowrap"
            >
              <span className="sm:hidden">{t("Register", "रजिस्टर")}</span>
              <span className="hidden sm:inline">{t("Register With Us", "रजिस्टर करें")}</span>
              <ArrowRight className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle menu"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 text-slate-700 hover:bg-slate-100 lg:hidden"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-slate-100 bg-white px-4 py-3 shadow-md lg:hidden">
            <nav className="grid grid-cols-2 gap-2 text-sm font-medium text-slate-700">
              <a
                href="#mandate-order"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl px-3 py-2 hover:bg-[#f4fbf9]"
              >
                {t("Order 838", "आदेश 838")}
              </a>
              <a
                href="#dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl px-3 py-2 hover:bg-[#f4fbf9]"
              >
                {t("Dashboard", "डैशबोर्ड")}
              </a>
              <a
                href="#features"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl px-3 py-2 hover:bg-[#f4fbf9]"
              >
                {t("Features", "सुविधाएँ")}
              </a>
              <a
                href="#templates"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl px-3 py-2 hover:bg-[#f4fbf9]"
              >
                {t("Templates", "डिज़ाइन")}
              </a>
              <a
                href="#pricing"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl px-3 py-2 hover:bg-[#f4fbf9]"
              >
                {t("Pricing", "कीमत")}
              </a>
              <Link
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl bg-slate-100 px-3 py-2 font-semibold text-[#073431]"
              >
                {t("Sign In", "लॉगिन")}
              </Link>
            </nav>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200/70 bg-white">
        {/* Subtle studio atmospheric radial glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 70% 50% at 50% -10%, rgba(16, 185, 129, 0.14), transparent 70%), radial-gradient(ellipse 40% 35% at 85% 20%, rgba(245, 183, 0, 0.08), transparent 70%)",
          }}
        />
        <div className="relative mx-auto max-w-6xl px-4 pt-12 pb-14 sm:px-6 md:pt-16 md:pb-16">
          <div className="mx-auto max-w-4xl text-center">
            <div className="flex min-h-[5.5rem] items-center justify-center sm:min-h-[6.5rem] md:min-h-[7.2rem]">
              <h1
                className={`font-extrabold tracking-[-0.03em] text-[#073431] transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  headlineVisible
                    ? "translate-y-0 opacity-100 blur-0"
                    : "-translate-y-2 opacity-0 blur-[2px]"
                } ${
                  isHi
                    ? "text-2xl sm:text-4xl md:text-[46px] leading-[1.24]"
                    : "text-3xl sm:text-5xl md:text-[54px] leading-[1.1]"
                }`}
              >
                {isHi
                  ? heroLines[headlineIdx]?.hi ?? heroLines[0]?.hi
                  : heroLines[headlineIdx]?.en ?? heroLines[0]?.en}
              </h1>
            </div>
          </div>

          <div id="mandate-order" className="iso-fade-2 mt-9 scroll-mt-24">
            <MandateScanViewer compact />
          </div>

          <div className="mx-auto max-w-3xl text-center">
            <p className="iso-fade-2 mt-9 text-lg font-semibold tracking-tight text-emerald-700 sm:text-xl">
              {t(
                "Live in 30 minutes after you submit your data.",
                "जानकारी देने के सिर्फ 30 मिनट में आपकी वेबसाइट लाइव।"
              )}
            </p>

            <p className="iso-fade-3 mx-auto mt-3.5 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base">
              {t(
                "Give every retail medical shop and hospital pharmacy a branded website in English or Hindi, owner & shop photos, strictly isolated inventory, and published stock snapshots.",
                "हर रिटेल मेडिकल स्टोर और अस्पताल फार्मेसी को अंग्रेज़ी या हिंदी में ब्रांडेड वेबसाइट, मालिक व दुकान की फोटो, सुरक्षित स्टॉक प्रबंधन और काउंटर QR दें।"
              )}
            </p>

            <div className="iso-fade-3 mt-8 flex flex-col items-center gap-2 px-2">
              <Link
                href="/register"
                className="group inline-flex min-h-13 items-center justify-center gap-3 rounded-full bg-[#073431] py-2 pl-7 pr-2.5 text-center text-sm font-bold text-white shadow-lg shadow-emerald-950/25 ring-1 ring-emerald-700/40 transition-all hover:-translate-y-0.5 hover:bg-[#0b4541] sm:pl-8 sm:text-[15px]"
              >
                <span>
                  {t(
                    "Get Your Pharmacy Website · Register With Us",
                    "अपनी फार्मेसी वेबसाइट बनवाएँ · रजिस्टर करें"
                  )}
                </span>
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#dcf5b0] text-[#073431] transition-transform group-hover:translate-x-0.5">
                  <ArrowRight className="h-4 w-4" />
                </span>
              </Link>
              <span className="text-[11px] font-medium text-slate-500">
                {t(
                  "Takes only 2 minutes · Live in 30 min after setup",
                  "सिर्फ 2 मिनट में फॉर्म भरें · सेटअप के 30 मिनट बाद लाइव"
                )}
              </span>
            </div>

            {/* Minimal Studio Proof Strip */}
            <div className="iso-fade-3 mx-auto mt-10 grid max-w-2xl grid-cols-2 gap-4 border-t border-slate-200/80 pt-7 sm:grid-cols-4">
              {stats.map((stat) =>
                stat.href ? (
                  <a
                    key={stat.href}
                    href={stat.href}
                    className="group rounded-xl py-1 text-center transition-colors hover:bg-emerald-50/70"
                  >
                    <div className="text-lg font-extrabold tracking-tight text-[#073431] group-hover:text-emerald-700 transition-colors">
                      {stat.value}
                    </div>
                    <div className="mt-0.5 text-[11px] font-medium text-slate-500 group-hover:text-emerald-700 transition-colors">
                      {stat.label}
                    </div>
                  </a>
                ) : (
                  <div key={stat.label} className="py-1 text-center">
                    <div className="text-lg font-extrabold tracking-tight text-[#073431]">
                      {stat.value}
                    </div>
                    <div className="mt-0.5 text-[11px] font-medium text-slate-500">
                      {stat.label}
                    </div>
                  </div>
                )
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Simple Benefits Grid */}
      <section id="features" className="border-t border-emerald-900/10 bg-[#e2f2ed] py-16 md:py-24 scroll-mt-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-700">
              {t("Why Choose IsoPharmacy", "IsoPharmacy क्यों चुनें")}
            </span>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#073431] sm:text-4xl">
              {t(
                "Everything your pharmacy needs to go online.",
                "आपकी फार्मेसी को ऑनलाइन लाने के लिए सब कुछ।"
              )}
            </h2>
            <p className="mt-2.5 text-sm text-slate-600 sm:text-base">
              {t(
                "Made for everyday medical store owners. Simple to use, no technical knowledge required.",
                "आम मेडिकल स्टोर मालिकों के लिए बना। आसान उपयोग, किसी तकनीकी ज्ञान की ज़रूरत नहीं।"
              )}
            </p>
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className="group rounded-3xl border border-slate-200/80 bg-white p-6 transition-all hover:-translate-y-0.5 hover:border-emerald-200 hover:shadow-md"
                >
                  <span
                    className={`flex h-11 w-11 items-center justify-center rounded-2xl ${feat.tone}`}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 text-base font-bold text-[#073431]">
                    {feat.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                    {feat.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works: Premium Dark Contrast Band */}
      <section className="relative overflow-hidden bg-[#073431] py-20 text-white md:py-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 80% 20%, rgba(220, 245, 176, 0.12), transparent 45%), radial-gradient(circle at 15% 85%, rgba(16, 185, 129, 0.18), transparent 50%)",
          }}
        />
        <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto max-w-xl text-center">
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#dcf5b0]">
              {t("Simple Workflow", "आसान प्रक्रिया")}
            </span>
            <h2 className="mt-2.5 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              {t(
                "From inquiry to live website in 3 steps.",
                "सिर्फ 3 आसान चरणों में अपनी वेबसाइट लाइव करें।"
              )}
            </h2>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {steps.map((item) => (
              <div
                key={item.step}
                className="rounded-3xl border border-white/10 bg-white/[0.06] p-7 backdrop-blur-sm transition-colors hover:border-[#dcf5b0]/40 hover:bg-white/[0.09]"
              >
                <div className="inline-flex rounded-full bg-[#dcf5b0]/15 px-3 py-1 text-[11px] font-bold tracking-wider text-[#dcf5b0]">
                  {t(`STEP ${item.step}`, `चरण ${item.step}`)}
                </div>
                <h3 className="mt-4 text-lg font-bold text-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-emerald-100/75">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Live Demo Showcase Section */}
      <section className="border-t border-slate-100 bg-[#f4fbf9] py-16 md:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-700">
              {t("Live Examples", "लाइव डेमो")}
            </span>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#073431] sm:text-4xl">
              {t(
                "See how your pharmacy website will look",
                "देखें आपकी फार्मेसी वेबसाइट कैसी दिखेगी"
              )}
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              {t(
                "Explore two real live demos, complete with published medicine stock, pharmacist photo, operating hours, and WhatsApp contact.",
                "दो असली लाइव डेमो देखें: दवाइयों की सूची, फार्मासिस्ट फोटो, दुकान का समय और WhatsApp बटन के साथ।"
              )}
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            <div className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-7 shadow-xs transition-all hover:border-emerald-300 hover:shadow-md">
              <div>
                <span className="inline-flex rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-bold text-emerald-800">
                  {t("Retail Medical Store", "रिटेल मेडिकल स्टोर")}
                </span>
                <h3 className="mt-3 text-xl font-bold text-[#073431]">
                  {t("Retail Medical Store Demo", "रिटेल मेडिकल स्टोर डेमो")}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  {t(
                    "See how a standalone medical shop displays its drug licence, registered pharmacist with photo, weekly published medicine list, and direct WhatsApp button.",
                    "देखें कि एक रिटेल मेडिकल स्टोर अपना ड्रग लाइसेंस, फार्मासिस्ट फोटो, साप्ताहिक दवा सूची और WhatsApp बटन कैसे दिखाता है।"
                  )}
                </p>
              </div>
              <Link
                href="/sites/sharma-medical-agra"
                className="mt-6 inline-flex h-11 w-fit items-center gap-2 rounded-full bg-[#073431] px-6 text-sm font-semibold text-white hover:bg-[#0b4541] transition-colors"
              >
                {t("Open Retail Demo", "रिटेल डेमो देखें")} <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-7 shadow-xs transition-all hover:border-blue-300 hover:shadow-md">
              <div>
                <span className="inline-flex rounded-full bg-blue-50 px-3 py-1 text-[11px] font-bold text-blue-800">
                  {t("Hospital Premise Pharmacy", "अस्पताल परिसर फार्मेसी")}
                </span>
                <h3 className="mt-3 text-xl font-bold text-[#073431]">
                  {t("City Hospital Pharmacy Demo", "सिटी हॉस्पिटल फार्मेसी डेमो")}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  {t(
                    "See how a hospital-premise pharmacy displays 24×7 hours, hospital department details, pharmacist photo, and the required PTR & PTC medicine price table.",
                    "देखें कि अस्पताल की फार्मेसी 24×7 समय, विभाग विवरण, फार्मासिस्ट फोटो और PTR व PTC मूल्य तालिका कैसे दिखाती है।"
                  )}
                </p>
              </div>
              <Link
                href="/sites/city-hospital-pharmacy"
                className="mt-6 inline-flex h-11 w-fit items-center gap-2 rounded-full bg-[#073431] px-6 text-sm font-semibold text-white hover:bg-[#0b4541] transition-colors"
              >
                {t("Open Hospital Demo", "अस्पताल डेमो देखें")} <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Owner Dashboard: 2-Column Explanation + Clean Scaled Preview */}
      <section
        id="dashboard"
        className="border-t border-slate-200/70 bg-white py-16 md:py-20 scroll-mt-20"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid gap-10 lg:grid-cols-[0.82fr_1.18fr] lg:items-center lg:gap-12">
            {/* Explanation First */}
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-emerald-700">
                {t("Your Owner Dashboard", "आपका मालिक डैशबोर्ड")}
              </span>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#073431] sm:text-3xl">
                {t(
                  "Manage your whole pharmacy website from one simple screen.",
                  "एक आसान स्क्रीन से अपनी पूरी फार्मेसी वेबसाइट संभालें।"
                )}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                {t(
                  "This is your private login panel (customers never see it). You don't need any technical skills. Keep your medicine list, prices, and counter QR updated in minutes.",
                  "यह आपका निजी लॉगिन पैनल है (ग्राहकों को यह नहीं दिखता)। इसमें किसी तकनीकी जानकारी की ज़रूरत नहीं। कुछ ही मिनटों में अपनी दवाइयों की सूची और काउंटर QR अपडेट रखें।"
                )}
              </p>

              <ul className="mt-6 space-y-3.5">
                {[
                  {
                    icon: ClipboardEdit,
                    title: t("Add or edit medicines anytime", "कभी भी दवा जोड़ें या बदलें"),
                    desc: t(
                      "Change prices, quantities, or mark an item out of stock in one tap.",
                      "दाम बदलें, स्टॉक सुधारें या एक क्लिक में 'आउट ऑफ स्टॉक' मार्क करें।"
                    ),
                  },
                  {
                    icon: Upload,
                    title: t("One-click publish", "एक क्लिक में लाइव करें"),
                    desc: t(
                      "Edits stay private until you press Publish, so no half-finished updates go online.",
                      "जब तक आप पब्लिश नहीं दबाते, बदलाव निजी रहते हैं।"
                    ),
                  },
                  {
                    icon: FileSpreadsheet,
                    title: t("Excel upload supported", "एक्सेल अपलोड सुविधा"),
                    desc: t(
                      "Upload hundreds of medicines at once instead of typing one by one.",
                      "एक-एक करके टाइप करने की बजाय एक साथ सैकड़ों दवाइयाँ अपलोड करें।"
                    ),
                  },
                  {
                    icon: QrCode,
                    title: t("Download counter QR poster", "काउंटर QR पोस्टर डाउनलोड करें"),
                    desc: t(
                      "Print a ready-made poster so customers can scan and view your website.",
                      "प्रिंट करने के लिए तैयार पोस्टर निकालें जिसे ग्राहक स्कैन कर सकें।"
                    ),
                  },
                ].map(({ icon: Icon, title, desc }) => (
                  <li key={title} className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-100/80 text-[#073431]">
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 leading-snug">
                      <div className="text-sm font-semibold text-[#073431]">{title}</div>
                      <div className="mt-0.5 text-xs text-slate-600">{desc}</div>
                    </div>
                  </li>
                ))}
              </ul>

              <Link
                href="/register"
                className="mt-7 inline-flex h-10 items-center gap-1.5 rounded-full bg-[#073431] px-5 text-xs font-semibold text-white shadow-xs hover:bg-[#0b4541] transition-colors"
              >
                {t("Get Your Dashboard · Register With Us", "अपना डैशबोर्ड पाएँ · रजिस्टर करें")}{" "}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {/* Clean Proportional Interactive Preview */}
            <div className="min-w-0">
              <div className="mb-2.5 flex items-center justify-between px-1 text-[11px] font-medium text-slate-500">
                <span>{t("Sample Owner Panel Preview", "मालिक पैनल का नमूना प्रीव्यू")}</span>
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-semibold text-emerald-700">
                  {t("Interactive", "क्लिक कर के देखें")}
                </span>
              </div>
              <div className="hidden sm:block">
                <ScaledDashboardPreview />
              </div>
              <div className="sm:hidden">
                <DashboardShowcase />
              </div>
              <p className="mt-2.5 text-center text-[11px] text-slate-500">
                {t(
                  "Sample pharmacy shown for illustration. Your shop gets its own private login.",
                  "यह केवल उदाहरण के लिए है। आपकी फार्मेसी को अपना अलग सुरक्षित लॉगिन मिलेगा।"
                )}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 20-Template Interactive Showcase */}
      <section id="templates" className="border-t border-slate-100 py-16 md:py-24 scroll-mt-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <TemplateGallerySection />
        </div>
      </section>

      {/* Pricing */}
      <section
        id="pricing"
        className="border-t border-slate-100 bg-[#f4fbf9] py-16 md:py-24 scroll-mt-20"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <PricingSection plans={plans} offers={offers} />
        </div>
      </section>

      {/* Clean CTA Banner */}
      <section className="py-16 md:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-[#073431] p-8 text-white sm:p-12 md:flex-row md:items-center">
            <div className="max-w-xl">
              <h2 className="text-2xl font-bold sm:text-3xl">
                {t(
                  "Ready to launch your first pharmacy pilot?",
                  "अपनी फार्मेसी वेबसाइट शुरू करने के लिए तैयार हैं?"
                )}
              </h2>
              <p className="mt-2 text-sm text-emerald-100/80">
                {t(
                  "Create an account in minutes and configure your retail or hospital pharmacy website with full isolation and snapshot control.",
                  "कुछ ही मिनटों में अपनी जानकारी भेजें और अपनी रिटेल या अस्पताल फार्मेसी वेबसाइट लाइव करवाएँ।"
                )}
              </p>
            </div>
            <Link
              href="/register"
              className="inline-flex h-12 shrink-0 items-center gap-2 rounded-full bg-[#dcf5b0] px-7 text-sm font-bold text-[#073431] hover:brightness-95"
            >
              {t("Register With Us", "रजिस्टर करें")} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div className="space-y-2">
              <img
                src="/brand/isopharmacy-logo.jpg"
                alt="IsoPharmacy"
                className="h-9 w-auto object-contain mix-blend-multiply"
              />
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span>{t("Powered by", "निर्माता")}</span>
                <a
                  href="https://isomorphic.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center hover:opacity-80 transition-opacity"
                >
                  <img
                    src="/brand/isomorphic-logo.png"
                    alt="isomorphic.in"
                    className="h-4 w-auto object-contain"
                  />
                </a>
              </div>
            </div>

            <div className="flex flex-wrap gap-6 text-xs font-medium text-slate-600">
              <Link href="/login" className="hover:text-[#073431]">
                {t("Sign In", "लॉगिन")}
              </Link>
              <Link href="/mandate" className="hover:text-[#073431]">
                {t("UPFSDA Order", "यूपी एफएसडीए आदेश")}
              </Link>
              <Link href="/register" className="hover:text-[#073431]">
                {t("Register With Us", "रजिस्टर करें")}
              </Link>
              <a href="#templates" className="hover:text-[#073431]">
                {t("Templates", "डिज़ाइन")}
              </a>
            </div>
          </div>

          <p className="mt-8 border-t border-slate-100 pt-6 text-xs leading-relaxed text-slate-500">
            {t(
              "Disclaimer: IsoPharmacy is a multi-tenant website and inventory publication platform. Platform verification is not government approval or certification. Participating pharmacies remain responsible for verifying and meeting all applicable Drugs and Cosmetics Act, state FSDA, and DPDP Act obligations.",
              "अस्वीकरण: IsoPharmacy एक वेबसाइट और स्टॉक प्रकाशन प्लेटफॉर्म है। प्लेटफॉर्म सत्यापन को सरकारी स्वीकृति या प्रमाण-पत्र न माना जाए। सभी फार्मेसियाँ लागू औषधि एवं प्रसाधन सामग्री अधिनियम, राज्य FSDA और DPDP नियमों का पालन करने के लिए स्वयं जिम्मेदार हैं।"
            )}
          </p>
        </div>
      </footer>
    </div>
  );
}
