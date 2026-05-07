import { Link } from "wouter";
import { Zap, ArrowRight, MapPin, Check } from "lucide-react";
import { useLang } from "@/contexts/LanguageContext";
import { useGetStationsSummary } from "@workspace/api-client-react";
import IsoSceneHero from "@/components/IsoSceneHero";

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
  const { t } = useLang();
  const { data: summary } = useGetStationsSummary();

  return (
    <div className="min-h-screen bg-background">

      {/* ════ HERO — two-column split ════ */}
      <section className="relative overflow-hidden bg-background" style={{ minHeight: "92vh" }}>
        {/* Subtle starfield */}
        <div className="absolute inset-0 pointer-events-none">
          {[[8,6],[22,14],[38,5],[52,11],[68,8],[82,3],[92,17],[14,24],[47,19],[71,21],[86,9],[28,29],[57,27],[76,15],[4,34],[24,39],[62,37],[89,31],[41,44],[11,41]].map(([l,t],i)=>(
            <div key={i} className="absolute rounded-full bg-white"
              style={{ left:`${l}%`, top:`${t}%`, width:i%3===0?"2px":"1px", height:i%3===0?"2px":"1px",
                opacity:0.15+(i%4)*0.08,
                animation:`starTwinkle ${2+(i%3)}s ease-in-out infinite`,
                animationDelay:`${i*0.3}s` }}
            />
          ))}
        </div>

        {/* Horizon glow */}
        <div className="absolute bottom-0 left-0 right-0 pointer-events-none"
          style={{ height:"50%", background:"radial-gradient(ellipse 80% 50% at 65% 100%, rgba(13,207,150,0.08) 0%, rgba(6,35,22,0.12) 45%, transparent 100%)" }}
        />

        {/* Main two-column layout */}
        <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8 flex flex-col lg:flex-row items-center gap-8 lg:gap-0 pt-16 pb-6 lg:pt-20 lg:pb-0" style={{ minHeight: "92vh" }}>

          {/* ── LEFT: Text content ─────────────────────── */}
          <div className="flex-1 flex flex-col justify-center lg:pr-12 text-center lg:text-left z-10">
            <p className="text-primary/80 text-xs font-bold tracking-[0.35em] uppercase mb-5">
              India's Largest EV Network
            </p>

            <h1 className="text-4xl sm:text-5xl xl:text-6xl font-black text-foreground leading-[1.08] max-w-xl">
              Join our network of{" "}
              <span className="text-primary">{summary?.totalStations ?? 12}+</span>
            </h1>
            <h2 className="text-4xl sm:text-5xl xl:text-6xl font-black leading-[1.08] mt-1">
              <span className="text-primary">EV Charging </span>
              <span className="text-foreground">Stations</span>
            </h2>

            <p className="mt-5 text-muted-foreground text-base max-w-md mx-auto lg:mx-0 leading-relaxed">
              {summary?.citiesCovered ?? 8} cities across India.{" "}
              {summary?.totalSlots ?? 68} charge points available.{" "}
              Book a slot in seconds.
            </p>

            {/* Mini stats strip */}
            <div className="flex flex-wrap gap-x-6 gap-y-2 mt-6 justify-center lg:justify-start">
              {[
                { val: summary?.totalStations ?? 12,     label: "Stations" },
                { val: summary?.availableNow ?? 40,      label: "Live Now" },
                { val: summary?.citiesCovered ?? 8,      label: "Cities" },
              ].map((s, i) => (
                <div key={i} className="flex items-baseline gap-1.5">
                  <span className="text-2xl font-black tabular-nums">{s.val}</span>
                  <span className="text-xs text-muted-foreground uppercase tracking-wider font-medium">{s.label}</span>
                </div>
              ))}
            </div>

            {/* CTA buttons */}
            <div className="flex flex-wrap gap-3 justify-center lg:justify-start mt-8">
              <Link href="/map">
                <button data-testid="button-hero-cta"
                  className="flex items-center gap-2 bg-primary text-white font-bold px-7 py-3 rounded-sm hover:bg-primary/90 transition-colors text-sm uppercase tracking-wider">
                  <MapPin className="h-4 w-4" /> Find Stations
                </button>
              </Link>
              <Link href="/stations">
                <button data-testid="button-hero-cta2"
                  className="flex items-center gap-2 bg-white/8 text-foreground font-bold px-7 py-3 rounded-sm hover:bg-white/12 transition-colors text-sm uppercase tracking-wider border border-border">
                  Browse Network <ArrowRight className="h-4 w-4" />
                </button>
              </Link>
            </div>

            {/* Trust note */}
            <p className="text-xs text-muted-foreground mt-6 flex items-center gap-1.5 justify-center lg:justify-start">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
              Live station data · Instant slot booking · Free to use
            </p>
          </div>

          {/* ── RIGHT: Isometric Scene ──────────────────── */}
          <div className="flex-1 flex items-center justify-center lg:justify-end relative w-full lg:w-auto">
            {/* Faint grid overlay behind illustration */}
            <div className="absolute inset-0 pointer-events-none opacity-20"
              style={{ backgroundImage:"linear-gradient(rgba(13,207,150,0.12) 1px, transparent 1px), linear-gradient(90deg, rgba(13,207,150,0.12) 1px, transparent 1px)",
                backgroundSize:"40px 40px" }}
            />
            <div className="relative w-full max-w-xl lg:max-w-2xl" style={{ minHeight: 380 }}>
              {/* Glow ring behind scene */}
              <div className="absolute inset-x-0 bottom-8 h-32 pointer-events-none"
                style={{ background:"radial-gradient(ellipse 70% 40% at 58% 100%, rgba(13,207,150,0.15) 0%, transparent 70%)" }}
              />
              <IsoSceneHero />
            </div>
          </div>
        </div>

        <style>{`
          @keyframes starTwinkle { 0%,100%{opacity:.1} 50%{opacity:.5} }
        `}</style>
      </section>

      {/* ════ STATS BAR ════ */}
      <section className="border-b border-border bg-card">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-5 divide-x divide-border">
            {[
              { value: summary?.totalStations ?? 12,  label: "Stations" },
              { value: summary?.totalSlots ?? 68,     label: "Charge Points" },
              { value: summary?.availableNow ?? 40,   label: "Available Now" },
              { value: summary?.citiesCovered ?? 8,   label: "Cities" },
              { value: summary?.totalEVsServed
                  ? `${Math.floor(summary.totalEVsServed/1000)}K+` : "1K+", label: "EVs Charged" },
            ].map((stat, i) => (
              <div key={i} className="py-6 px-4 text-center" data-testid={`stat-${i}`}>
                <div className="text-3xl font-black tabular-nums">{stat.value}</div>
                <div className="text-xs text-muted-foreground font-medium mt-0.5 uppercase tracking-wider">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ════ CHARGER LINEUP ════ */}
      <section className="py-20 lg:py-28 bg-muted/20">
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
              <div key={i} data-testid={`card-charger-type-${i}`} className={`bg-card p-8 flex flex-col ${item.featured ? "relative" : ""}`}>
                {item.featured && (
                  <div className="absolute top-4 right-4 bg-primary text-white text-[10px] font-black px-2 py-0.5 uppercase tracking-wider rounded-sm">Most Popular</div>
                )}
                <div className="text-xs font-bold tracking-[0.2em] uppercase text-muted-foreground mb-4">{item.tag}</div>
                <h3 className="text-2xl font-black mb-1">{item.name}</h3>
                <p className="text-muted-foreground text-sm mb-6">{item.subtitle}</p>
                <div className="mb-1 text-xs text-muted-foreground uppercase tracking-wider font-medium">Starting at</div>
                <div className="text-4xl font-black mb-0.5">₹{item.price}<span className="text-base font-normal text-muted-foreground">/kWh</span></div>
                <div className="my-6 space-y-2">
                  {item.features.map((f, j) => (
                    <div key={j} className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Check className="h-3.5 w-3.5 text-primary flex-shrink-0"/>{f}
                    </div>
                  ))}
                </div>
                <div className="mt-auto space-y-2">
                  <Link href={item.href}>
                    <button className="w-full bg-primary text-white font-bold py-3 px-4 rounded-sm text-sm flex items-center justify-between hover:bg-primary/90 transition-colors">
                      {item.cta} <ArrowRight className="h-4 w-4"/>
                    </button>
                  </Link>
                  <Link href="/map">
                    <button className="w-full border border-border font-medium py-2.5 px-4 rounded-sm text-sm flex items-center justify-between text-muted-foreground hover:text-foreground hover:border-foreground transition-colors">
                      View on Map <ArrowRight className="h-3.5 w-3.5"/>
                    </button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ════ NETWORK CITIES ════ */}
      <section className="py-16 border-y border-border overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 mb-8">
          <p className="text-xs font-bold tracking-[0.25em] uppercase text-muted-foreground">Our network</p>
          <h2 className="text-3xl font-black mt-1">Charging across India</h2>
        </div>
        <div className="flex gap-px overflow-x-auto no-scrollbar">
          {cities.map((city, i) => (
            <Link key={i} href={`/stations?city=${city}`}>
              <div data-testid={`city-${city}`} className="flex-shrink-0 px-8 py-10 border-r border-border bg-card hover:bg-muted/40 transition-colors cursor-pointer group min-w-[160px]">
                <div className="w-1.5 h-1.5 rounded-full bg-primary mb-3 group-hover:scale-150 transition-transform"/>
                <div className="font-bold text-lg">{city}</div>
                <div className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1">
                  <Zap className="h-3 w-3 text-primary"/> Active
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ════ HOW IT WORKS ════ */}
      <section className="py-20 lg:py-28 bg-background">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="mb-16">
            <p className="text-xs font-bold tracking-[0.25em] uppercase text-muted-foreground mb-2">Process</p>
            <h2 className="text-4xl lg:text-5xl font-black">{t("howItWorks")}</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-8">
            {[
              { n:"01", title:"Locate", desc:"Open ChargePoint India. Allow location or enter a city. See every active station within range, with live availability." },
              { n:"02", title:"Reserve", desc:"Choose your charger type, pick an available slot, set your duration. Confirm in under 30 seconds." },
              { n:"03", title:"Charge", desc:"Navigate to the station. Your slot is held. Plug in, charge up, and track progress from your dashboard." },
            ].map((step, i) => (
              <div key={i} data-testid={`step-${i+1}`}>
                <div className="text-6xl font-black text-muted-foreground/20 leading-none mb-6 select-none">{step.n}</div>
                <div className="w-8 h-px bg-primary mb-4"/>
                <h3 className="text-2xl font-black mb-3">{step.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ════ MULTILINGUAL STRIP ════ */}
      <section className="bg-card border-y border-border py-16">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
            <div>
              <p className="text-xs font-bold tracking-[0.25em] uppercase text-primary/80 mb-2">Built for Bharat</p>
              <h2 className="text-3xl lg:text-4xl font-black">भारत की भाषा में</h2>
              <p className="text-muted-foreground text-sm mt-2 max-w-sm">Use ChargePoint India in Hindi, Tamil, Telugu, Bengali, Punjabi, and 18+ more Indian languages.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {["हिन्दी","தமிழ்","తెలుగు","বাংলা","ਪੰਜਾਬੀ","ಕನ್ನಡ","മലയാളം","ଓଡ଼ିଆ"].map(l=>(
                <span key={l} className="px-3 py-1.5 text-sm font-semibold bg-muted border border-border rounded-sm hover:bg-primary/15 hover:border-primary/40 transition-colors cursor-default">{l}</span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ════ CTA ════ */}
      <section className="py-24 bg-background">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <div className="inline-flex items-center gap-2 text-primary text-xs font-bold tracking-[0.25em] uppercase mb-4">
            <div className="w-4 h-px bg-primary"/>Zero Queue. Always.<div className="w-4 h-px bg-primary"/>
          </div>
          <h2 className="text-4xl lg:text-5xl font-black leading-tight mb-4">{t("ctaTitle")}</h2>
          <p className="text-muted-foreground mb-10 max-w-lg mx-auto">{t("ctaSubtitle")}</p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Link href="/register">
              <button data-testid="button-cta-register" className="flex items-center gap-2 bg-primary text-white font-bold px-8 py-3.5 rounded-sm hover:bg-primary/90 transition-colors text-sm uppercase tracking-wider">
                Create Account <ArrowRight className="h-4 w-4"/>
              </button>
            </Link>
            <Link href="/stations">
              <button data-testid="button-cta-stations" className="flex items-center gap-2 border border-border text-foreground font-bold px-8 py-3.5 rounded-sm hover:bg-muted transition-colors text-sm uppercase tracking-wider">
                Browse Stations <ArrowRight className="h-4 w-4"/>
              </button>
            </Link>
          </div>
        </div>
      </section>

      {/* ════ FOOTER ════ */}
      <footer className="border-t border-border py-10 bg-card">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex items-center gap-2">
              <Zap className="h-4 w-4 fill-primary text-primary"/>
              <span className="font-black text-sm uppercase tracking-tight">ChargePoint<span className="text-primary"> India</span></span>
            </div>
            <p className="text-xs text-muted-foreground">Powering India's EV Revolution — Vision 2047</p>
            <div className="flex gap-6 text-xs text-muted-foreground">
              {["/map","/stations","/dashboard","/admin"].map(href=>(
                <Link key={href} href={href}>
                  <span className="hover:text-foreground cursor-pointer transition-colors capitalize">{href.slice(1)}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
