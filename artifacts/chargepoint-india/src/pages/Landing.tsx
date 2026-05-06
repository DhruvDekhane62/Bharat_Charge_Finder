import { Link } from "wouter";
import { Zap, ArrowRight, MapPin, Clock, Globe2, Check } from "lucide-react";
import { useLang } from "@/contexts/LanguageContext";
import { useGetStationsSummary } from "@workspace/api-client-react";

const chargerLineup = [
  {
    tag: "Type 01",
    name: "AC Charging",
    subtitle: "For 2-wheelers & light EVs",
    price: "6.50",
    features: ["3.3 – 7.2 kW output", "2–4 hour charge", "Type-2 connector"],
    cta: "Find AC Stations",
    href: "/stations?type=AC",
  },
  {
    tag: "Type 02",
    name: "DC Fast Charging",
    subtitle: "For 4-wheelers & SUVs",
    price: "8.50",
    features: ["25 – 50 kW output", "30–60 min charge", "CCS2 / CHAdeMO"],
    cta: "Find DC Stations",
    href: "/stations?type=DC",
    featured: true,
  },
  {
    tag: "Type 03",
    name: "Ultra Fast",
    subtitle: "Commercial & highway hubs",
    price: "12.00",
    features: ["100 – 350 kW output", "10–20 min charge", "All connectors"],
    cta: "Find Ultra Stations",
    href: "/stations?type=Fast",
  },
];

const cities = ["Mumbai", "Delhi", "Bangalore", "Hyderabad", "Pune", "Chennai", "Ahmedabad", "Noida"];

export default function Landing() {
  const { t, lang } = useLang();
  const { data: summary } = useGetStationsSummary();

  return (
    <div className="min-h-screen bg-background">
      {/* ─── HERO — full-bleed Ather-inspired ─── */}
      <section className="relative bg-[#111] overflow-hidden">
        {/* Concrete-texture overlay via SVG noise */}
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 512 512' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
            backgroundSize: "200px 200px",
          }}
        />

        {/* Green ambient light — bottom center like Ather */}
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[600px] h-[200px] bg-primary/15 rounded-full blur-3xl" />

        {/* Vertical green accent lines — charger aesthetic */}
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 flex gap-32 pointer-events-none select-none">
          <div className="w-px h-48 bg-gradient-to-b from-transparent via-primary/60 to-primary opacity-80" />
          <div className="w-px h-36 bg-gradient-to-b from-transparent via-primary/40 to-primary/80 opacity-60" />
        </div>

        {/* Hero text — centered like Ather */}
        <div className="relative max-w-5xl mx-auto px-6 lg:px-8 py-32 lg:py-48 text-center">
          <p className="text-primary/80 text-xs font-bold tracking-[0.3em] uppercase mb-6">
            India's EV Charging Network
          </p>
          <h1 className="text-5xl sm:text-6xl lg:text-8xl font-black text-white leading-[0.9] tracking-tight mb-4">
            {lang === "hi" ? (
              <>खोजें। चार्ज करें।<br />जाएं।</>
            ) : (
              <>Charge anywhere.<br />In minutes.</>
            )}
          </h1>
          {/* Ather-style green indicator bar */}
          <div className="flex items-center justify-center gap-3 my-8">
            <div className="h-px w-16 bg-white/20" />
            <div className="h-1 w-24 bg-primary rounded-full shadow-[0_0_12px_rgba(34,197,94,0.8)]" />
            <div className="h-px w-16 bg-white/20" />
          </div>
          <p className="text-white/50 text-lg max-w-xl mx-auto mb-10 leading-relaxed">
            {summary?.totalStations ?? 12} stations. {summary?.citiesCovered ?? 8} cities. Book a slot in seconds — from Leh to Kanyakumari.
          </p>

          <div className="flex flex-wrap gap-3 justify-center">
            <Link href="/map">
              <button
                data-testid="button-hero-cta"
                className="flex items-center gap-2 bg-primary text-white font-bold px-7 py-3 rounded-sm hover:bg-primary/90 transition-colors text-sm uppercase tracking-wider"
              >
                <MapPin className="h-4 w-4" /> Find Stations
              </button>
            </Link>
            <Link href="/stations">
              <button
                data-testid="button-hero-cta2"
                className="flex items-center gap-2 bg-white/10 text-white font-bold px-7 py-3 rounded-sm hover:bg-white/15 transition-colors text-sm uppercase tracking-wider border border-white/20"
              >
                Browse Network <ArrowRight className="h-4 w-4" />
              </button>
            </Link>
          </div>
        </div>
      </section>

      {/* ─── STATS BAR — minimal ticker-style ─── */}
      <section className="border-b border-border bg-background">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-5 divide-x divide-border">
            {[
              { value: summary?.totalStations ?? 12, label: "Stations" },
              { value: summary?.totalSlots ?? 68, label: "Charge Points" },
              { value: summary?.availableNow ?? 40, label: "Available Now" },
              { value: summary?.citiesCovered ?? 8, label: "Cities" },
              { value: summary?.totalEVsServed ? `${Math.floor(summary.totalEVsServed / 1000)}K+` : "1K+", label: "EVs Charged" },
            ].map((stat, i) => (
              <div key={i} className="py-6 px-4 text-center" data-testid={`stat-${i}`}>
                <div className="text-3xl font-black tabular-nums">{stat.value}</div>
                <div className="text-xs text-muted-foreground font-medium mt-0.5 uppercase tracking-wider">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CHARGER LINEUP — OLA-style product cards ─── */}
      <section className="py-20 lg:py-28 bg-[#f5f5f5] dark:bg-muted/30">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="mb-12">
            <p className="text-xs font-bold tracking-[0.25em] uppercase text-muted-foreground mb-2">Charging Network</p>
            <h2 className="text-4xl lg:text-5xl font-black leading-tight">
              Pick your charger.<br />
              <span className="text-primary">Power up.</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-border rounded-lg overflow-hidden shadow-sm">
            {chargerLineup.map((item, i) => (
              <div
                key={i}
                data-testid={`card-charger-type-${i}`}
                className={`bg-background p-8 flex flex-col ${item.featured ? "relative" : ""}`}
              >
                {item.featured && (
                  <div className="absolute top-4 right-4 bg-primary text-white text-[10px] font-black px-2 py-0.5 uppercase tracking-wider rounded-sm">
                    Most Popular
                  </div>
                )}
                <div className="text-xs font-bold tracking-[0.2em] uppercase text-muted-foreground mb-4">{item.tag}</div>
                <h3 className="text-2xl font-black mb-1">{item.name}</h3>
                <p className="text-muted-foreground text-sm mb-6">{item.subtitle}</p>

                <div className="mb-1 text-xs text-muted-foreground uppercase tracking-wider font-medium">Starting at</div>
                <div className="text-4xl font-black mb-0.5">
                  ₹{item.price}
                  <span className="text-base font-normal text-muted-foreground">/kWh</span>
                </div>

                <div className="my-6 space-y-2">
                  {item.features.map((f, j) => (
                    <div key={j} className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Check className="h-3.5 w-3.5 text-primary flex-shrink-0" />
                      {f}
                    </div>
                  ))}
                </div>

                <div className="mt-auto space-y-2">
                  <Link href={item.href}>
                    <button className="w-full bg-foreground text-background font-bold py-3 px-4 rounded-sm text-sm flex items-center justify-between hover:bg-foreground/85 transition-colors">
                      {item.cta} <ArrowRight className="h-4 w-4" />
                    </button>
                  </Link>
                  <Link href={`/map`}>
                    <button className="w-full border border-border font-medium py-2.5 px-4 rounded-sm text-sm flex items-center justify-between text-muted-foreground hover:text-foreground hover:border-foreground transition-colors">
                      View on Map <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── NETWORK CITIES — horizontal scroll city list ─── */}
      <section className="py-16 border-y border-border overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 mb-8">
          <p className="text-xs font-bold tracking-[0.25em] uppercase text-muted-foreground">Our network</p>
          <h2 className="text-3xl font-black mt-1">Charging across India</h2>
        </div>
        <div className="flex gap-px overflow-x-auto no-scrollbar">
          {cities.map((city, i) => (
            <Link key={i} href={`/stations?city=${city}`}>
              <div
                data-testid={`city-${city}`}
                className="flex-shrink-0 px-8 py-10 border-r border-border bg-background hover:bg-muted/40 transition-colors cursor-pointer group min-w-[160px]"
              >
                <div className="w-1.5 h-1.5 rounded-full bg-primary mb-3 group-hover:scale-150 transition-transform" />
                <div className="font-bold text-lg">{city}</div>
                <div className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1">
                  <Zap className="h-3 w-3 text-primary" />
                  Active
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ─── HOW IT WORKS — clean numbered steps ─── */}
      <section className="py-20 lg:py-28 bg-background">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="mb-16">
            <p className="text-xs font-bold tracking-[0.25em] uppercase text-muted-foreground mb-2">Process</p>
            <h2 className="text-4xl lg:text-5xl font-black">{t("howItWorks")}</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-8">
            {[
              {
                n: "01",
                title: "Locate",
                desc: "Open ChargePoint India. Allow location or enter a city. See every active station within range, with live availability.",
              },
              {
                n: "02",
                title: "Reserve",
                desc: "Choose your charger type, pick an available slot, set your duration. Confirm in under 30 seconds.",
              },
              {
                n: "03",
                title: "Charge",
                desc: "Navigate to the station. Your slot is held. Plug in, charge up, and track progress from your dashboard.",
              },
            ].map((step, i) => (
              <div key={i} data-testid={`step-${i + 1}`}>
                <div className="text-6xl font-black text-muted/30 leading-none mb-6 select-none">{step.n}</div>
                <div className="w-8 h-px bg-primary mb-4" />
                <h3 className="text-2xl font-black mb-3">{step.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── LANGUAGE STRIP — multilingual ─── */}
      <section className="bg-[#111] text-white py-16">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
            <div>
              <p className="text-xs font-bold tracking-[0.25em] uppercase text-primary/80 mb-2">Built for Bharat</p>
              <h2 className="text-3xl lg:text-4xl font-black">भारत की भाषा में</h2>
              <p className="text-white/50 text-sm mt-2 max-w-sm">
                Use ChargePoint India in Hindi, Tamil, Telugu, Bengali, Punjabi, and 18+ more Indian languages.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {["हिन्दी", "தமிழ்", "తెలుగు", "বাংলা", "ਪੰਜਾਬੀ", "ಕನ್ನಡ", "മലയാളം", "ଓଡ଼ିଆ"].map((l) => (
                <span
                  key={l}
                  className="px-3 py-1.5 text-sm font-semibold bg-white/10 border border-white/10 rounded-sm hover:bg-primary/20 hover:border-primary/40 transition-colors cursor-default"
                  data-testid={`lang-tag-${l}`}
                >
                  {l}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ─── FINAL CTA — minimal dark ─── */}
      <section className="py-24 bg-background">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <div className="inline-flex items-center gap-2 text-primary text-xs font-bold tracking-[0.25em] uppercase mb-4">
            <div className="w-4 h-px bg-primary" />
            Zero Queue. Always.
            <div className="w-4 h-px bg-primary" />
          </div>
          <h2 className="text-4xl lg:text-5xl font-black leading-tight mb-4">
            {t("ctaTitle")}
          </h2>
          <p className="text-muted-foreground mb-10 max-w-lg mx-auto">{t("ctaSubtitle")}</p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Link href="/register">
              <button
                data-testid="button-cta-register"
                className="flex items-center gap-2 bg-foreground text-background font-bold px-8 py-3.5 rounded-sm hover:bg-foreground/85 transition-colors text-sm uppercase tracking-wider"
              >
                Create Account <ArrowRight className="h-4 w-4" />
              </button>
            </Link>
            <Link href="/stations">
              <button
                data-testid="button-cta-stations"
                className="flex items-center gap-2 border border-border text-foreground font-bold px-8 py-3.5 rounded-sm hover:bg-muted transition-colors text-sm uppercase tracking-wider"
              >
                Browse Stations <ArrowRight className="h-4 w-4" />
              </button>
            </Link>
          </div>
        </div>
      </section>

      {/* ─── FOOTER ─── */}
      <footer className="border-t border-border py-10 bg-background">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex items-center gap-2">
              <Zap className="h-4 w-4 fill-primary text-primary" />
              <span className="font-black text-sm uppercase tracking-tight">
                ChargePoint<span className="text-primary"> India</span>
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              Powering India's EV Revolution — Vision 2047
            </p>
            <div className="flex gap-6 text-xs text-muted-foreground">
              {["/map", "/stations", "/dashboard", "/admin"].map((href) => (
                <Link key={href} href={href}>
                  <span className="hover:text-foreground cursor-pointer transition-colors capitalize">
                    {href.slice(1)}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
