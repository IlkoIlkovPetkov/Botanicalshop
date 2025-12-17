import React, { useEffect, useMemo, useState } from "react";
import { HashRouter, Routes, Route, NavLink, useLocation } from "react-router-dom";
import {
  Leaf,
  Languages,
  LayoutGrid,
  Info,
  MapPin,
  Shield,
  BadgeCheck,
  Sparkles,
  Factory,
  ExternalLink,
  Phone,
  Mail,
} from "lucide-react";

/**
 * Botanical Shop — informational website (BG/EN)
 *
 * ✅ Pages: Home, About Us
 * ✅ Palette: Green + White
 * ✅ Language toggle (localStorage)
 *
 * NOTE:
 * - Catalog and Admin were removed per request.
 */

// --- Storage keys ---
const LS = {
  LANG: "bs_lang",
};

// --- Helpers ---
function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

function encodeMapsQuery(q: string) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
}

// --- Theme tokens (Tailwind utility strings) ---
const THEME = {
  pageBg: "bg-white text-green-950",
  topBar: "border-b border-green-900/10 bg-white/80 backdrop-blur",
  surface: "border border-green-900/10 bg-white",
  surfaceTint: "bg-green-50",
  ring: "ring-1 ring-green-900/10",
  muted: "text-green-900/65",
  muted2: "text-green-900/55",
  strong: "text-green-950",
  accent: "text-green-700",
};

// --- Source-based contact info (from botanical.bg contact pages) ---
const CONTACTS = {
  shop: {
    title: { bg: "Физически магазин (София)", en: "Physical shop (Sofia)" },
    address: {
      bg: "бул. Княз Александър Дондуков 25, София, България",
      en: "25 Knyaz Alexander Dondukov Blvd, Sofia, Bulgaria",
    },
    email: "shop@botanical.bg",
    phone: "+359 877 640 060",
  },
  facility: {
    title: { bg: "Производствена база", en: "Production facility" },
    address: {
      bg: "Пловдив, България, 4121, с. Чешнегирово, Индустриална зона 1",
      en: "Plovdiv, Bulgaria 4121, Cheshnegirovo, Industrial zone 1",
    },
    email: "sales@botanical.bg",
    phones: ["+359 893 544 776", "+359 3118 23 61", "+359 3118 23 62"],
  },
};

// --- About timeline (user-provided) ---
const ABOUT_TIMELINE: Array<{
  year: number;
  bg: string;
  en: string;
  icon: React.ComponentType<any>;
}> = [
  {
    year: 1991,
    bg: 'Основаване. С несигурните стъпки на малко дете е основана компания "Илтокони" ООД в с. Чешнегирово, 25 км от гр. Пловдив. Основната дейност е преработка и търговия със сушени билки и гъби.',
    en: 'Founded. The company "Iltokoni" Ltd. is founded in the village of Cheshnegirovo, 25 km from Plovdiv. Core activity: processing and trading dried herbs and mushrooms.',
    icon: Leaf,
  },
  {
    year: 1992,
    bg: 'Полагане на основите на успеха. Започва изграждането на складова база. Закупуват се първите машини за преработка на сушени билки. С много упоритост и труд "Илтокони" ООД става един от основните преработватели на сушени билки и гъби в България.',
    en: "Building the foundations. Warehouse base construction begins and the first processing machines are acquired. With persistence and hard work, the company becomes one of Bulgaria’s key processors of dried herbs and mushrooms.",
    icon: Factory,
  },
  {
    year: 1997,
    bg: "Директен износ. Започва директен износ. Първоначално износът е само за Германия, а по-късно и за Испания, Франция, Австрия, Хърватия и Италия. Днес имат удоволствието да продават билките си в Индия и Китай.",
    en: "Direct export begins: first to Germany, later to Spain, France, Austria, Croatia and Italy. Today, products also reach India and China.",
    icon: ExternalLink,
  },
  {
    year: 2008,
    bg: 'Нова посока. Създадено е дъщерното дружество "Илтокони - Ботаникъл" ЕООД за производство и търговия с билкови и плодови чайове под марката BOTANICAL. Построена е нова модерна база и са закупени машини за пакетиране на чай.',
    en: 'New direction. Subsidiary "Iltokoni – Botanical" Ltd. is created to produce and trade herbal and fruit teas under the BOTANICAL brand. A new modern facility is built, with tea packaging machinery.',
    icon: Sparkles,
  },
  {
    year: 2013,
    bg: 'Сливане. "Илтокони" ООД и "Илтокони - Ботаникъл" ООД се сливат в общо дружество – "БОТАНИКЪЛ ЕУ" ООД.',
    en: 'Merger. "Iltokoni" and "Iltokoni – Botanical" merge into a single company: "BOTANICAL EU" Ltd.',
    icon: BadgeCheck,
  },
  {
    year: 2014,
    bg: "Сертифицирано качество. В началото на 2014 г. компанията е сертифицирана по стандарта IFS Food – ver. 6.",
    en: "Certified quality. In early 2014, the company is certified under the IFS Food standard (ver. 6).",
    icon: Shield,
  },
  {
    year: 2024,
    bg: "Ново начало. Започва разширяване на марката в Австрия, стартира новият уебсайт и се представя гамата от премиум чайове и билкови екстракти на нови клиенти.",
    en: "A new beginning. Expansion in Austria begins, the new website launches, and the premium teas and herbal extracts range is introduced to new customers.",
    icon: Sparkles,
  },
];

// --- i18n ---
const STRINGS = {
  nav: {
    home: { bg: "Начало", en: "Home" },
    about: { bg: "За нас", en: "About" },
  },
  common: {
    language: { bg: "Език", en: "Language" },
    siteNotice: {
      bg: "Това е сайт за Botanical Shop.",
      en: "This is a website for Botanical Shop.",
    },
    openMaps: { bg: "Отвори в Maps", en: "Open in Maps" },
    contact: { bg: "Контакти", en: "Contact" },
  },
  home: {
    title: { bg: "Botanical Shop", en: "Botanical Shop" },
    subtitle: {
      bg: "Чайове, билки и натурални продукти — създадени с грижа и уважение към природата.",
      en: "Teas, herbs and natural products — crafted with care and respect for nature.",
    },
    cta: { bg: "Научи повече", en: "Learn more" },
  },
  about: {
    title: { bg: "За нас", en: "About us" },
    subtitle: {
      bg: "История, качество и традиция — от Чешнегирово до клиенти по целия свят.",
      en: "Story, quality and tradition — from Cheshnegirovo to customers worldwide.",
    },
    valuesTitle: { bg: "Какво ни води", en: "What drives us" },
    timelineTitle: { bg: "Хронология", en: "Timeline" },
    whereTitle: { bg: "Къде да ни намериш", en: "Where to find us" },
    qualityTitle: { bg: "Качество", en: "Quality" },
  },
};

function useLang() {
  const [lang, setLang] = useState<"bg" | "en">((localStorage.getItem(LS.LANG) as any) || "bg");
  useEffect(() => {
    localStorage.setItem(LS.LANG, lang);
  }, [lang]);
  const t = (path: string) => {
    const parts = path.split(".");
    let cur: any = STRINGS;
    for (const p of parts) cur = cur?.[p];
    return cur?.[lang] ?? path;
  };
  return { lang, setLang, t };
}

// --- UI ---
function TopBar({ lang, setLang, t }: { lang: string; setLang: (v: any) => void; t: (p: string) => string }) {
  const [open, setOpen] = useState(false);
  const location = useLocation();

  // close language dropdown on route change
  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  return (
    <header className={cx("sticky top-0 z-50", THEME.topBar)}>
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <NavLink to="/" className="group flex items-center gap-2">
          <span className={cx("grid h-9 w-9 place-items-center rounded-2xl", THEME.surfaceTint, THEME.ring)}>
            <Leaf className="h-5 w-5 text-green-700" />
          </span>
          <div className="leading-tight">
            <div className={cx("text-sm font-semibold", THEME.strong)}>Botanical Shop</div>
            <div className={cx("text-xs", THEME.muted2)}>{t("common.siteNotice")}</div>
          </div>
        </NavLink>

        <nav className="hidden items-center gap-1 md:flex">
          <NavItem to="/" icon={LayoutGrid} label={t("nav.home")} />
          <NavItem to="/about" icon={Info} label={t("nav.about")} />
        </nav>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setOpen((v) => !v)}
            className={cx(
              "inline-flex items-center gap-2 rounded-2xl px-3 py-2 text-sm",
              THEME.surfaceTint,
              THEME.ring,
              "hover:bg-green-100"
            )}
            aria-label={t("common.language")}
          >
            <Languages className="h-4 w-4 text-green-700" />
            <span className="hidden sm:inline">{t("common.language")}</span>
            <span className={cx("rounded-xl px-2 py-0.5 text-xs", THEME.surface, THEME.ring)}>
              {lang.toUpperCase()}
            </span>
          </button>

          {open && (
            <div className="relative">
              <div className={cx("absolute right-0 mt-2 w-44 overflow-hidden rounded-2xl", THEME.surface, THEME.ring, "shadow-lg")}> 
                <LangRow
                  active={lang === "bg"}
                  onClick={() => (setLang("bg"), setOpen(false))}
                  label="Български"
                />
                <LangRow
                  active={lang === "en"}
                  onClick={() => (setLang("en"), setOpen(false))}
                  label="English"
                />
              </div>
            </div>
          )}

          <MobileMenu t={t} />
        </div>
      </div>
    </header>
  );
}

function MobileMenu({ t }: { t: (p: string) => string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="md:hidden">
      <button
        onClick={() => setOpen(true)}
        className={cx(
          "inline-flex items-center gap-2 rounded-2xl px-3 py-2 text-sm",
          THEME.surfaceTint,
          THEME.ring,
          "hover:bg-green-100"
        )}
        aria-label="Menu"
      >
        <LayoutGrid className="h-4 w-4 text-green-700" />
        <span className="hidden sm:inline">Menu</span>
      </button>
      {open && (
        <div className="fixed inset-0 z-50 bg-black/20 backdrop-blur-sm" onClick={() => setOpen(false)}>
          <div
            className={cx(
              "absolute right-3 top-3 w-[85vw] max-w-sm rounded-3xl p-3",
              THEME.surface,
              THEME.ring,
              "shadow-2xl"
            )}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-1">
              <div className={cx("text-sm font-semibold", THEME.strong)}>Botanical Shop</div>
              <button className={cx("rounded-2xl p-2", THEME.surfaceTint, THEME.ring)} onClick={() => setOpen(false)}>
                <Info className="h-4 w-4 text-green-700" />
              </button>
            </div>
            <div className="mt-3 grid gap-1">
              <MobileNav to="/" onClick={() => setOpen(false)} label={t("nav.home")} />
              <MobileNav to="/about" onClick={() => setOpen(false)} label={t("nav.about")} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function MobileNav({ to, label, onClick }: { to: string; label: string; onClick: () => void }) {
  return (
    <NavLink
      to={to}
      onClick={onClick}
      className={({ isActive }) =>
        cx(
          "rounded-2xl px-4 py-3 text-sm transition",
          isActive ? "bg-green-700 text-white" : "bg-green-50 text-green-950 hover:bg-green-100",
          "ring-1 ring-green-900/10"
        )
      }
    >
      {label}
    </NavLink>
  );
}

function NavItem({ to, icon: Icon, label }: { to: string; icon: any; label: string }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        cx(
          "inline-flex items-center gap-2 rounded-2xl px-3 py-2 text-sm ring-1 transition",
          isActive
            ? "bg-green-700 text-white ring-green-700"
            : "bg-transparent text-green-950 ring-transparent hover:bg-green-50 hover:ring-green-900/10"
        )
      }
    >
      <Icon className="h-4 w-4" />
      {label}
    </NavLink>
  );
}

function LangRow({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) {
  return (
    <button
      onClick={onClick}
      className={cx(
        "flex w-full items-center justify-between px-4 py-3 text-sm",
        active ? "bg-green-700 text-white" : "text-green-950 hover:bg-green-50"
      )}
    >
      <span>{label}</span>
      {active && <BadgeCheck className="h-4 w-4" />}
    </button>
  );
}

function PageShell({ children }: { children: React.ReactNode }) {
  return <main className="mx-auto max-w-6xl px-4 py-8 md:py-12">{children}</main>;
}

function Card({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cx("rounded-3xl p-5 shadow-sm", THEME.surface, THEME.ring, className)}>
      {children}
    </div>
  );
}

function Pill({ children }: { children: React.ReactNode }) {
  return (
    <span className={cx("inline-flex items-center rounded-full px-2.5 py-1 text-xs", THEME.surfaceTint, THEME.ring, THEME.strong)}>
      {children}
    </span>
  );
}

function Button({
  children,
  href,
  onClick,
  variant = "primary",
  className,
}: {
  children: React.ReactNode;
  href?: string;
  onClick?: () => void;
  variant?: "primary" | "ghost";
  className?: string;
}) {
  const styles =
    variant === "primary"
      ? "bg-green-700 text-white hover:bg-green-800 ring-1 ring-green-700"
      : "bg-green-50 text-green-950 hover:bg-green-100 ring-1 ring-green-900/10";

  const cls = cx(
    "inline-flex items-center justify-center gap-2 rounded-2xl px-4 py-2 text-sm font-medium transition",
    styles,
    className
  );

  if (href) {
    return (
      <a href={href} target="_blank" rel="noreferrer" className="inline-flex">
        <span className={cls}>{children}</span>
      </a>
    );
  }

  return (
    <button onClick={onClick} className={cls} type="button">
      {children}
    </button>
  );
}

// --- Pages ---
function HomePage({ lang, t }: { lang: "bg" | "en"; t: (p: string) => string }) {
  const highlights = useMemo(
    () => [
      {
        icon: Leaf,
        title: { bg: "Природни съставки", en: "Natural ingredients" },
        text: {
          bg: "Подбрани билки, плодове и подправки — фокус върху вкус и баланс.",
          en: "Selected herbs, fruits and spices — focused on taste and balance.",
        },
      },
      {
        icon: Shield,
        title: { bg: "Контрол на качеството", en: "Quality control" },
        text: {
          bg: "Проследяване на суровините и процесите — от прием до готов продукт.",
          en: "Monitoring raw materials and processes — from intake to finished product.",
        },
      },
      {
        icon: Sparkles,
        title: { bg: "Ритуали за всеки ден", en: "Everyday rituals" },
        text: {
          bg: "За уют, свежест, релакс и добро настроение.",
          en: "For comfort, freshness, relaxation and good mood.",
        },
      },
    ],
    []
  );

  return (
    <PageShell>
      <div className={cx("relative overflow-hidden rounded-[2.75rem] p-7 md:p-10", THEME.surfaceTint, THEME.ring)}>
        <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-green-200/40 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 -right-24 h-80 w-80 rounded-full bg-green-300/30 blur-3xl" />

        <div className="relative">
          <div className={cx("inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs", THEME.surface, THEME.ring, THEME.muted)}>
            <Leaf className="h-3.5 w-3.5 text-green-700" /> {t("common.siteNotice")}
          </div>

          <h1 className="mt-4 text-3xl font-semibold tracking-tight text-green-950 md:text-5xl">
            {t("home.title")}
          </h1>
          <p className="mt-3 max-w-2xl text-base text-green-900/75 md:text-lg">{t("home.subtitle")}</p>

          <div className="mt-6 flex flex-wrap gap-2">
            <NavLink to="/about" className="inline-flex">
              <Button>
                <Info className="h-4 w-4" /> {t("home.cta")}
              </Button>
            </NavLink>
            <Button variant="ghost" href={encodeMapsQuery(CONTACTS.shop.address[lang])}>
              <MapPin className="h-4 w-4" /> {t("common.openMaps")}
            </Button>
          </div>

          <div className="mt-8 grid gap-3 md:grid-cols-3">
            <MiniContact lang={lang} />
            <MiniQuality lang={lang} />
            <MiniTimeline lang={lang} />
          </div>
        </div>
      </div>

      <div className="mt-10 grid gap-4 md:grid-cols-3">
        {highlights.map((h, idx) => {
          const Icon = h.icon;
          return (
            <Card key={idx} className="relative overflow-hidden">
              <div className="pointer-events-none absolute -right-14 -top-14 h-48 w-48 rounded-full bg-green-100 blur-3xl" />
              <div className="relative">
                <div className="flex items-center gap-2">
                  <span className={cx("grid h-10 w-10 place-items-center rounded-2xl", THEME.surfaceTint, THEME.ring)}>
                    <Icon className="h-5 w-5 text-green-700" />
                  </span>
                  <div className={cx("text-sm font-semibold", THEME.strong)}>{h.title[lang]}</div>
                </div>
                <div className={cx("mt-3 text-sm", THEME.muted)}>{h.text[lang]}</div>
              </div>
            </Card>
          );
        })}
      </div>

      <Footer lang={lang} t={t} />
    </PageShell>
  );
}

function MiniContact({ lang }: { lang: "bg" | "en" }) {
  return (
    <Card className="p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className={cx("text-sm font-semibold", THEME.strong)}>{CONTACTS.shop.title[lang]}</div>
          <div className={cx("mt-1 text-xs", THEME.muted2)}>{CONTACTS.shop.address[lang]}</div>
        </div>
        <Pill>{lang === "bg" ? "Адрес" : "Address"}</Pill>
      </div>
      <div className="mt-3 grid gap-2 text-sm">
        <a className={cx("inline-flex items-center gap-2 hover:underline", THEME.accent)} href={`tel:${CONTACTS.shop.phone.replace(/\s+/g, "")}`}>
          <Phone className="h-4 w-4" /> {CONTACTS.shop.phone}
        </a>
        <a className={cx("inline-flex items-center gap-2 hover:underline", THEME.accent)} href={`mailto:${CONTACTS.shop.email}`}>
          <Mail className="h-4 w-4" /> {CONTACTS.shop.email}
        </a>
      </div>
    </Card>
  );
}

function MiniQuality({ lang }: { lang: "bg" | "en" }) {
  return (
    <Card className="p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className={cx("text-sm font-semibold", THEME.strong)}>{lang === "bg" ? "Сертифицирано качество" : "Certified quality"}</div>
          <div className={cx("mt-1 text-xs", THEME.muted2)}>{lang === "bg" ? "IFS Food (ver. 6)" : "IFS Food (ver. 6)"}</div>
        </div>
        <Pill>{lang === "bg" ? "Стандарт" : "Standard"}</Pill>
      </div>
      <div className={cx("mt-3 text-sm", THEME.muted)}>
        {lang === "bg"
          ? "Фокус върху последователност, безопасност и проследимост." 
          : "Focused on consistency, safety and traceability."}
      </div>
    </Card>
  );
}

function MiniTimeline({ lang }: { lang: "bg" | "en" }) {
  const start = 1991;
  const years = Math.max(0, new Date().getFullYear() - start);
  return (
    <Card className="p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className={cx("text-sm font-semibold", THEME.strong)}>{lang === "bg" ? "История" : "History"}</div>
          <div className={cx("mt-1 text-xs", THEME.muted2)}>
            {lang === "bg" ? `От ${start} г. · ~${years} години` : `Since ${start} · ~${years} years`}
          </div>
        </div>
        <Pill>{lang === "bg" ? "От 1991" : "Since 1991"}</Pill>
      </div>
      <div className={cx("mt-3 text-sm", THEME.muted)}>
        {lang === "bg"
          ? "Път от билки и традиция към премиум чайове и екстракти." 
          : "A path from herbs and tradition to premium teas and extracts."}
      </div>
    </Card>
  );
}

function AboutPage({ lang, t }: { lang: "bg" | "en"; t: (p: string) => string }) {
  return (
    <PageShell>
      {/* Hero */}
      <div className={cx("relative overflow-hidden rounded-[2.75rem] p-7 md:p-10", THEME.surfaceTint, THEME.ring)}>
        <div className="pointer-events-none absolute -left-28 -top-28 h-96 w-96 rounded-full bg-green-200/40 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -right-24 h-96 w-96 rounded-full bg-green-300/30 blur-3xl" />

        <div className="relative grid gap-6 md:grid-cols-[1.1fr_0.9fr] md:items-end">
          <div>
            <div className={cx("inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs", THEME.surface, THEME.ring, THEME.muted)}>
              <Info className="h-3.5 w-3.5 text-green-700" /> {t("common.siteNotice")}
            </div>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight text-green-950 md:text-5xl">
              {t("about.title")}
            </h2>
            <p className="mt-3 max-w-2xl text-base text-green-900/75 md:text-lg">{t("about.subtitle")}</p>

            <div className="mt-6 flex flex-wrap gap-2">
              <Button variant="ghost" href={encodeMapsQuery(CONTACTS.shop.address[lang])}>
                <MapPin className="h-4 w-4" /> {CONTACTS.shop.title[lang]}
              </Button>
              <Button variant="ghost" href={encodeMapsQuery(CONTACTS.facility.address[lang])}>
                <Factory className="h-4 w-4" /> {CONTACTS.facility.title[lang]}
              </Button>
            </div>
          </div>

          {/* Quick facts */}
          <Card className="relative overflow-hidden">
            <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-green-100 blur-3xl" />
            <div className="relative grid gap-3">
              <div className={cx("text-sm font-semibold", THEME.strong)}>{t("about.valuesTitle")}</div>
              <ValueRow
                icon={Leaf}
                title={lang === "bg" ? "Подбор и чистота" : "Selection & purity"}
                text={
                  lang === "bg"
                    ? "Подбиране на билки и суровини с внимание към произхода." 
                    : "Careful selection of herbs and materials with attention to origin."
                }
              />
              <ValueRow
                icon={Shield}
                title={lang === "bg" ? "Качество във всяка стъпка" : "Quality at every step"}
                text={
                  lang === "bg"
                    ? "Контрол от приемането до експедицията на готовия продукт." 
                    : "Control from intake to shipment of finished products."
                }
              />
              <ValueRow
                icon={Sparkles}
                title={lang === "bg" ? "Съвременен подход" : "Modern approach"}
                text={
                  lang === "bg"
                    ? "Създаваме продукти, които пасват на динамичния начин на живот." 
                    : "We create products that fit a modern, dynamic lifestyle."
                }
              />
            </div>
          </Card>
        </div>
      </div>

      {/* Contact blocks */}
      <div className="mt-10 grid gap-4 md:grid-cols-2">
        <ContactCard
          lang={lang}
          title={CONTACTS.shop.title[lang]}
          address={CONTACTS.shop.address[lang]}
          email={CONTACTS.shop.email}
          phone={CONTACTS.shop.phone}
        />
        <ContactCard
          lang={lang}
          title={CONTACTS.facility.title[lang]}
          address={CONTACTS.facility.address[lang]}
          email={CONTACTS.facility.email}
          phones={CONTACTS.facility.phones}
        />
      </div>

      {/* Timeline */}
      <div className="mt-12">
        <div className="flex items-end justify-between gap-3">
          <div>
            <div className={cx("text-xl font-semibold", THEME.strong)}>{t("about.timelineTitle")}</div>
            <div className={cx("mt-1 text-sm", THEME.muted)}>
              {lang === "bg" ? "Ключови моменти от развитието." : "Key moments of the journey."}
            </div>
          </div>
          <Pill>{lang === "bg" ? "1991 → 2024" : "1991 → 2024"}</Pill>
        </div>

        <div className="mt-5 grid gap-3">
          {ABOUT_TIMELINE.map((e, idx) => {
            const Icon = e.icon;
            return (
              <div key={e.year} className={cx("relative rounded-3xl p-5", THEME.surface, THEME.ring)}>
                {/* left rail */}
                <div className="pointer-events-none absolute left-6 top-0 hidden h-full w-px bg-green-900/10 sm:block" />

                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:gap-4">
                  <div className="flex items-center gap-3 sm:min-w-[220px]">
                    <span className={cx("grid h-11 w-11 place-items-center rounded-2xl", THEME.surfaceTint, THEME.ring)}>
                      <Icon className="h-5 w-5 text-green-700" />
                    </span>
                    <div>
                      <div className={cx("text-sm font-semibold", THEME.strong)}>{e.year}</div>
                      <div className={cx("text-xs", THEME.muted2)}>
                        {lang === "bg" ? "Събитие" : "Event"}
                      </div>
                    </div>
                  </div>

                  <div className={cx("text-sm", THEME.muted)}>
                    {lang === "bg" ? e.bg : e.en}
                  </div>
                </div>

                {/* subtle index badge */}
                <div className={cx("absolute right-5 top-5 hidden rounded-full px-2 py-1 text-[10px] sm:inline-flex", THEME.surfaceTint, THEME.ring, THEME.muted2)}>
                  {idx + 1}/{ABOUT_TIMELINE.length}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <Footer lang={lang} t={t} />
    </PageShell>
  );
}

function ValueRow({ icon: Icon, title, text }: { icon: any; title: string; text: string }) {
  return (
    <div className={cx("flex items-start gap-3 rounded-2xl p-3", THEME.surfaceTint, THEME.ring)}>
      <span className={cx("mt-0.5 grid h-9 w-9 place-items-center rounded-2xl", THEME.surface, THEME.ring)}>
        <Icon className="h-4 w-4 text-green-700" />
      </span>
      <div>
        <div className={cx("text-sm font-semibold", THEME.strong)}>{title}</div>
        <div className={cx("mt-1 text-sm", THEME.muted)}>{text}</div>
      </div>
    </div>
  );
}

function ContactCard({
  lang,
  title,
  address,
  email,
  phone,
  phones,
}: {
  lang: "bg" | "en";
  title: string;
  address: string;
  email: string;
  phone?: string;
  phones?: string[];
}) {
  const mapUrl = encodeMapsQuery(address);

  return (
    <Card className="relative overflow-hidden">
      <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-green-100 blur-3xl" />
      <div className="relative">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className={cx("text-sm font-semibold", THEME.strong)}>{title}</div>
            <div className={cx("mt-1 text-sm", THEME.muted)}>{address}</div>
          </div>
          <Pill>{lang === "bg" ? "Контакт" : "Contact"}</Pill>
        </div>

        <div className="mt-4 grid gap-2 text-sm">
          {phone ? (
            <a className={cx("inline-flex items-center gap-2 hover:underline", THEME.accent)} href={`tel:${phone.replace(/\s+/g, "")}`}>
              <Phone className="h-4 w-4" /> {phone}
            </a>
          ) : null}

          {phones?.length ? (
            <div className="grid gap-1">
              {phones.map((p) => (
                <a key={p} className={cx("inline-flex items-center gap-2 hover:underline", THEME.accent)} href={`tel:${p.replace(/\s+/g, "")}`}>
                  <Phone className="h-4 w-4" /> {p}
                </a>
              ))}
            </div>
          ) : null}

          <a className={cx("inline-flex items-center gap-2 hover:underline", THEME.accent)} href={`mailto:${email}`}>
            <Mail className="h-4 w-4" /> {email}
          </a>

          <div className="mt-2">
            <Button variant="ghost" href={mapUrl}>
              <MapPin className="h-4 w-4" /> {lang === "bg" ? "Отвори адреса" : "Open address"}
              <ExternalLink className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
}

function Footer({ lang, t }: { lang: "bg" | "en"; t: (p: string) => string }) {
  return (
    <footer className="mt-12 border-t border-green-900/10 pt-8">
      <div className="grid gap-6 md:grid-cols-3">
        <div>
          <div className={cx("text-sm font-semibold", THEME.strong)}>Botanical Shop</div>
          <div className={cx("mt-2 text-sm", THEME.muted)}>{t("common.siteNotice")}</div>
          <div className={cx("mt-3 text-xs", THEME.muted2)}>
            {lang === "bg"
              ? "Информационен сайт на две езикови версии (BG/EN)."
              : "Informational site in two languages (BG/EN)."}
          </div>
        </div>

        <div>
          <div className={cx("text-sm font-semibold", THEME.strong)}>{t("common.contact")}</div>
          <div className="mt-3 space-y-2 text-sm">
            <div className={cx("font-medium", THEME.strong)}>{CONTACTS.shop.title[lang]}</div>
            <div className={THEME.muted}>{CONTACTS.shop.address[lang]}</div>
            <div className="flex flex-wrap gap-3">
              <a className={cx("inline-flex items-center gap-2 hover:underline", THEME.accent)} href={`mailto:${CONTACTS.shop.email}`}>
                <Mail className="h-4 w-4" /> {CONTACTS.shop.email}
              </a>
              <a className={cx("inline-flex items-center gap-2 hover:underline", THEME.accent)} href={`tel:${CONTACTS.shop.phone.replace(/\s+/g, "")}`}>
                <Phone className="h-4 w-4" /> {CONTACTS.shop.phone}
              </a>
            </div>
          </div>
        </div>

        <div>
          <div className={cx("text-sm font-semibold", THEME.strong)}>{lang === "bg" ? "Адреси" : "Addresses"}</div>
          <div className="mt-3 grid gap-3 text-sm">
            <a className={cx("inline-flex items-start gap-2 hover:underline", THEME.accent)} href={encodeMapsQuery(CONTACTS.shop.address[lang])} target="_blank" rel="noreferrer">
              <MapPin className="mt-0.5 h-4 w-4" />
              <span>
                <span className={cx("font-medium", THEME.strong)}>{lang === "bg" ? "Магазин" : "Shop"}</span>
                <span className={cx("block", THEME.muted)}>{CONTACTS.shop.address[lang]}</span>
              </span>
            </a>
            <a className={cx("inline-flex items-start gap-2 hover:underline", THEME.accent)} href={encodeMapsQuery(CONTACTS.facility.address[lang])} target="_blank" rel="noreferrer">
              <Factory className="mt-0.5 h-4 w-4" />
              <span>
                <span className={cx("font-medium", THEME.strong)}>{lang === "bg" ? "База" : "Facility"}</span>
                <span className={cx("block", THEME.muted)}>{CONTACTS.facility.address[lang]}</span>
              </span>
            </a>
          </div>
        </div>
      </div>

      <div className="mt-8 flex flex-col gap-2 border-t border-green-900/10 pt-6 md:flex-row md:items-center md:justify-between">
        <div className={cx("text-sm", THEME.muted2)}>© {new Date().getFullYear()} Botanical Shop</div>
        <div className={cx("text-xs", THEME.muted2)}>
          {lang === "bg"
            ? "Данните за контакт са взети от публичните страници на botanical.bg."
            : "Contact details are sourced from botanical.bg public pages."}
        </div>
      </div>
    </footer>
  );
}

function AppInner() {
  const { lang, setLang, t } = useLang();

  return (
    <div className={cx("min-h-screen", THEME.pageBg)}>
      <div className="pointer-events-none fixed inset-0 opacity-70">
        <div className="absolute -left-24 -top-28 h-[520px] w-[520px] rounded-full bg-green-200/40 blur-3xl" />
        <div className="absolute bottom-[-180px] right-[-140px] h-[520px] w-[520px] rounded-full bg-green-300/30 blur-3xl" />
      </div>

      <TopBar lang={lang} setLang={setLang} t={t} />

      <Routes>
        <Route path="/" element={<HomePage lang={lang} t={t} />} />
        <Route path="/about" element={<AboutPage lang={lang} t={t} />} />
        <Route
          path="*"
          element={
            <PageShell>
              <Card>
                <div className={cx("text-sm", THEME.muted)}>
                  {lang === "bg" ? "Страницата не е намерена." : "Page not found."}
                </div>
                <div className="mt-4">
                  <NavLink to="/" className="inline-flex">
                    <Button>{lang === "bg" ? "Към Начало" : "Go Home"}</Button>
                  </NavLink>
                </div>
              </Card>
            </PageShell>
          }
        />
      </Routes>
    </div>
  );
}

export default function BotanicalShopApp() {
  return (
    <HashRouter>
      <AppInner />
    </HashRouter>
  );
}
