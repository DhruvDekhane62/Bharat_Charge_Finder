import { Link } from "wouter";
import { Zap, ArrowRight, MapPin, Check } from "lucide-react";
import { useLang } from "@/contexts/LanguageContext";
import { useGetStationsSummary } from "@workspace/api-client-react";

/* ─── Station pins data: [x%, y%, label] ─── */
const PINS: Array<[number, number, string]> = [
  [6.5,  52, "S"],
  [12,   45, "S"],
  [18,   38, "S"],
  [24,   55, "S"],
  [30,   42, "S"],
  [36,   30, "S"],
  [42,   58, "S"],
  [48,   36, "S"],
  [54,   62, "S"],
  [60,   40, "S"],
  [67,   50, "S"],
  [72,   34, "S"],
  [78,   56, "S"],
  [84,   44, "S"],
  [90,   65, "S"],
  [94,   52, "S"],
];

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

/* ─── Pin SVG icon ─── */
function Pin({ label, delay = 0 }: { label: string; delay?: number }) {
  return (
    <div
      className="absolute -translate-x-1/2 -translate-y-full pointer-events-none select-none"
      style={{ animation: `pinFloat 3s ease-in-out infinite`, animationDelay: `${delay}s` }}
    >
      <div className="relative flex flex-col items-center">
        {/* Drop shadow glow */}
        <div className="absolute bottom-0 w-4 h-1.5 bg-[#ef4444]/40 blur-sm rounded-full translate-y-1.5" />
        {/* Pin body */}
        <div className="relative w-7 h-7 rounded-full rounded-br-none rotate-45 bg-gradient-to-br from-[#ef4444] to-[#b91c1c] shadow-[0_0_12px_rgba(239,68,68,0.5)] border border-[#dc2626]/60">
          <span className="absolute inset-0 flex items-center justify-center -rotate-45 text-[9px] font-black text-white">
            {label}
          </span>
        </div>
        {/* Pin tail */}
        <div className="w-0 h-0 border-l-[4px] border-r-[4px] border-t-[6px] border-l-transparent border-r-transparent border-t-[#b91c1c] -mt-px" />
      </div>
    </div>
  );
}

export default function Landing() {
  const { t, lang } = useLang();
  const { data: summary } = useGetStationsSummary();

  return (
    <div className="min-h-screen bg-background">

      {/* ════════════════════════════════════════
          HERO — City skyline + pins
      ════════════════════════════════════════ */}
      <section className="relative overflow-hidden" style={{ background: "#07091a", minHeight: "92vh" }}>

        {/* Starfield */}
        <div className="absolute inset-0 pointer-events-none">
          {[
            [10,8],[20,15],[35,5],[50,12],[65,7],[80,3],[90,18],[15,25],[45,20],[70,22],[85,10],[30,30],
            [55,28],[75,16],[5,35],[25,40],[60,38],[88,32],[40,45],[12,42]
          ].map(([l, t], i) => (
            <div
              key={i}
              className="absolute rounded-full bg-white"
              style={{
                left: `${l}%`, top: `${t}%`,
                width: i % 3 === 0 ? "2px" : "1px",
                height: i % 3 === 0 ? "2px" : "1px",
                opacity: 0.3 + (i % 4) * 0.1,
                animation: `starTwinkle ${2 + (i % 3)}s ease-in-out infinite`,
                animationDelay: `${i * 0.3}s`,
              }}
            />
          ))}
        </div>

        {/* Horizon glow — city light pollution */}
        <div
          className="absolute bottom-0 left-0 right-0 pointer-events-none"
          style={{ height: "55%", background: "radial-gradient(ellipse 100% 60% at 50% 100%, rgba(239,68,68,0.08) 0%, rgba(120,40,20,0.12) 40%, transparent 100%)" }}
        />

        {/* ─── Headline — centered ─── */}
        <div className="relative z-10 flex flex-col items-center justify-center pt-24 pb-4 px-6 text-center">
          <p className="text-[#ef4444]/80 text-xs font-bold tracking-[0.35em] uppercase mb-5">
            India's Largest EV Network
          </p>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white leading-tight max-w-3xl">
            Join our network of{" "}
            <span className="text-white">{summary?.totalStations ?? 12}+</span>
          </h1>
          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-black leading-tight mt-1">
            <span className="text-[#ef4444]">EV </span>
            <span className="text-[#ef4444]">Charging </span>
            <span className="text-white">Stations</span>
          </h2>
          <p className="mt-5 text-white/40 text-base max-w-md">
            {summary?.citiesCovered ?? 8} cities. {summary?.totalSlots ?? 68} charge points. Book a slot in seconds.
          </p>

          <div className="flex flex-wrap gap-3 justify-center mt-8">
            <Link href="/map">
              <button
                data-testid="button-hero-cta"
                className="flex items-center gap-2 bg-[#ef4444] text-white font-bold px-7 py-3 rounded-sm hover:bg-[#dc2626] transition-colors text-sm uppercase tracking-wider"
              >
                <MapPin className="h-4 w-4" /> Find Stations
              </button>
            </Link>
            <Link href="/stations">
              <button
                data-testid="button-hero-cta2"
                className="flex items-center gap-2 bg-white/8 text-white font-bold px-7 py-3 rounded-sm hover:bg-white/15 transition-colors text-sm uppercase tracking-wider border border-white/15"
              >
                Browse Network <ArrowRight className="h-4 w-4" />
              </button>
            </Link>
          </div>
        </div>

        {/* ─── Cityscape + Pins ─── */}
        <div className="relative w-full mt-2" style={{ height: "42vh", minHeight: 260 }}>
          {/* Pins — absolutely positioned over the cityscape */}
          {PINS.map(([x, y, label], i) => (
            <div
              key={i}
              className="absolute z-20"
              style={{ left: `${x}%`, top: `${y}%` }}
            >
              <Pin label={label} delay={i * 0.18} />
            </div>
          ))}

          {/* City skyline SVG */}
          <svg
            className="absolute bottom-0 left-0 w-full"
            viewBox="0 0 1440 320"
            preserveAspectRatio="xMidYMax slice"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <linearGradient id="cityGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1a1f3a" />
                <stop offset="100%" stopColor="#0d1128" />
              </linearGradient>
              <linearGradient id="cityGrad2" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#141830" />
                <stop offset="100%" stopColor="#0a0d1f" />
              </linearGradient>
              <linearGradient id="treeGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0f2010" />
                <stop offset="100%" stopColor="#071209" />
              </linearGradient>
              {/* Window glow */}
              <filter id="windowGlow">
                <feGaussianBlur stdDeviation="1" result="blur" />
                <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
              </filter>
            </defs>

            {/* ── Far background layer: distant haze ── */}
            <rect x="0" y="180" width="1440" height="140" fill="#0d1128" />

            {/* ── Background buildings (lighter, far) ── */}
            {/* Far left cluster */}
            <rect x="0"   y="220" width="40"  height="100" fill="#161b35" />
            <rect x="42"  y="200" width="30"  height="120" fill="#161b35" />
            <rect x="74"  y="215" width="25"  height="105" fill="#151a32" />
            <rect x="101" y="190" width="35"  height="130" fill="#161b35" />
            <rect x="138" y="210" width="28"  height="110" fill="#151a32" />
            <rect x="168" y="205" width="22"  height="115" fill="#161b35" />
            {/* Far right cluster */}
            <rect x="1200" y="210" width="40" height="110" fill="#161b35" />
            <rect x="1242" y="195" width="35" height="125" fill="#151a32" />
            <rect x="1279" y="215" width="30" height="105" fill="#161b35" />
            <rect x="1311" y="205" width="38" height="115" fill="#151a32" />
            <rect x="1351" y="220" width="28" height="100" fill="#161b35" />
            <rect x="1381" y="200" width="59" height="120" fill="#151a32" />

            {/* ── Mid layer buildings ── */}
            {/* Left-center */}
            <rect x="190" y="170" width="38" height="150" fill="url(#cityGrad2)" />
            <rect x="230" y="155" width="30" height="165" fill="url(#cityGrad2)" />
            <rect x="262" y="175" width="45" height="145" fill="url(#cityGrad2)" />
            <rect x="309" y="160" width="25" height="160" fill="url(#cityGrad2)" />
            {/* Antenna on tall building */}
            <rect x="238" y="140" width="2"  height="15"  fill="#22c55e" opacity="0.6" />
            <rect x="274" y="160" width="2"  height="15"  fill="#ef4444" opacity="0.5" />

            {/* Center-left skyscrapers */}
            <rect x="340" y="100" width="45" height="220" fill="url(#cityGrad)" />
            <rect x="387" y="120" width="32" height="200" fill="url(#cityGrad2)" />
            <rect x="421" y="85"  width="55" height="235" fill="url(#cityGrad)" />
            <rect x="478" y="130" width="28" height="190" fill="url(#cityGrad2)" />
            {/* Antennas */}
            <rect x="365" y="88"  width="3"  height="12"  fill="#ffffff" opacity="0.3" />
            <rect x="446" y="72"  width="3"  height="13"  fill="#22c55e" opacity="0.7" />
            <rect x="447" y="68"  width="1"  height="4"   fill="#22c55e" opacity="0.9" />

            {/* Center TALL cluster — focal point */}
            <rect x="508" y="55"  width="60" height="265" fill="url(#cityGrad)" />
            <rect x="570" y="70"  width="42" height="250" fill="url(#cityGrad2)" />
            <rect x="614" y="40"  width="70" height="280" fill="url(#cityGrad)" />
            <rect x="686" y="65"  width="50" height="255" fill="url(#cityGrad2)" />
            <rect x="738" y="50"  width="58" height="270" fill="url(#cityGrad)" />
            {/* Tallest building antennas */}
            <rect x="647" y="25"  width="4"  height="15"  fill="#ffffff" opacity="0.4" />
            <rect x="648" y="20"  width="2"  height="5"   fill="#ef4444" opacity="0.9" />
            <rect x="649" y="18"  width="1"  height="3"   fill="#ef4444" />
            <rect x="536" y="42"  width="3"  height="13"  fill="#22c55e" opacity="0.6" />
            <rect x="760" y="38"  width="3"  height="12"  fill="#ffffff" opacity="0.35" />

            {/* Center-right buildings */}
            <rect x="798" y="90"  width="48" height="230" fill="url(#cityGrad)" />
            <rect x="848" y="110" width="36" height="210" fill="url(#cityGrad2)" />
            <rect x="886" y="75"  width="55" height="245" fill="url(#cityGrad)" />
            <rect x="943" y="125" width="30" height="195" fill="url(#cityGrad2)" />
            <rect x="975" y="105" width="42" height="215" fill="url(#cityGrad)" />
            <rect x="907" y="62"  width="3"  height="13"  fill="#22c55e" opacity="0.7" />
            <rect x="908" y="58"  width="1"  height="4"   fill="#22c55e" />

            {/* Right-center */}
            <rect x="1019" y="140" width="38" height="180" fill="url(#cityGrad2)" />
            <rect x="1059" y="120" width="50" height="200" fill="url(#cityGrad)" />
            <rect x="1111" y="150" width="32" height="170" fill="url(#cityGrad2)" />
            <rect x="1145" y="130" width="44" height="190" fill="url(#cityGrad)" />
            <rect x="1075" y="108" width="3"  height="12"  fill="#ffffff" opacity="0.3" />

            {/* ── Windows — warm amber glow ── */}
            {/* Center tower windows */}
            {[0,1,2,3,4,5,6].map(row => (
              [0,1,2].map(col => (
                <rect
                  key={`w-c-${row}-${col}`}
                  x={620 + col * 20}
                  y={55 + row * 30}
                  width="10"
                  height="14"
                  fill="#fbbf24"
                  opacity={0.12 + Math.random() * 0.18}
                />
              ))
            ))}
            {/* Left tower windows */}
            {[0,1,2,3,4].map(row => (
              [0,1].map(col => (
                <rect
                  key={`w-l-${row}-${col}`}
                  x={350 + col * 18}
                  y={112 + row * 26}
                  width="9"
                  height="12"
                  fill="#fbbf24"
                  opacity={0.1 + Math.random() * 0.15}
                />
              ))
            ))}
            {/* Right tower windows */}
            {[0,1,2,3,4].map(row => (
              [0,1,2].map(col => (
                <rect
                  key={`w-r-${row}-${col}`}
                  x={892 + col * 16}
                  y={88 + row * 28}
                  width="9"
                  height="12"
                  fill="#fbbf24"
                  opacity={0.1 + Math.random() * 0.15}
                />
              ))
            ))}

            {/* ── Ground + road layer ── */}
            <rect x="0" y="296" width="1440" height="24" fill="#0a0d20" />
            {/* Road divider */}
            <rect x="0" y="307" width="1440" height="2" fill="#1a1f3a" />
            {/* Streetlight glow spots */}
            {[150, 380, 620, 860, 1100, 1340].map((x, i) => (
              <ellipse key={i} cx={x} cy={296} rx="30" ry="6" fill="#fbbf24" opacity="0.06" />
            ))}

            {/* ── Trees / greenery in foreground ── */}
            {/* Left side trees */}
            {[20, 55, 90, 125, 158].map((x, i) => (
              <g key={`tl-${i}`}>
                <ellipse cx={x} cy={285} rx={10 + i % 3 * 3} ry={14 + i % 2 * 4} fill="url(#treeGrad)" />
                <ellipse cx={x + 5} cy={280} rx={8 + i % 2 * 2} ry={10 + i % 3 * 2} fill="url(#treeGrad)" opacity="0.7" />
              </g>
            ))}
            {/* Right side trees */}
            {[1280, 1315, 1350, 1385, 1415].map((x, i) => (
              <g key={`tr-${i}`}>
                <ellipse cx={x} cy={285} rx={10 + i % 3 * 3} ry={14 + i % 2 * 4} fill="url(#treeGrad)" />
                <ellipse cx={x - 5} cy={280} rx={8 + i % 2 * 2} ry={10 + i % 3 * 2} fill="url(#treeGrad)" opacity="0.7" />
              </g>
            ))}
            {/* Center-left trees */}
            {[200, 230, 260].map((x, i) => (
              <g key={`tc-${i}`}>
                <ellipse cx={x} cy={290} rx={8 + i * 2} ry={12 + i * 2} fill="url(#treeGrad)" />
              </g>
            ))}

            {/* ── Foreground ground bar ── */}
            <rect x="0" y="308" width="1440" height="12" fill="#07091a" />
          </svg>
        </div>
      </section>

      {/* Inline animation styles */}
      <style>{`
        @keyframes pinFloat {
          0%, 100% { transform: translate(-50%, -100%) translateY(0px); }
          50%       { transform: translate(-50%, -100%) translateY(-6px); }
        }
        @keyframes starTwinkle {
          0%, 100% { opacity: 0.2; }
          50%       { opacity: 0.7; }
        }
      `}</style>

      {/* ─── STATS BAR ─── */}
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
                      <Check className="h-3.5 w-3.5 text-primary flex-shrink-0" />{f}
                    </div>
                  ))}
                </div>
                <div className="mt-auto space-y-2">
                  <Link href={item.href}>
                    <button className="w-full bg-foreground text-background font-bold py-3 px-4 rounded-sm text-sm flex items-center justify-between hover:bg-foreground/85 transition-colors">
                      {item.cta} <ArrowRight className="h-4 w-4" />
                    </button>
                  </Link>
                  <Link href="/map">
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

      {/* ─── NETWORK CITIES ─── */}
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
                  <Zap className="h-3 w-3 text-primary" /> Active
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ─── HOW IT WORKS ─── */}
      <section className="py-20 lg:py-28 bg-background">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="mb-16">
            <p className="text-xs font-bold tracking-[0.25em] uppercase text-muted-foreground mb-2">Process</p>
            <h2 className="text-4xl lg:text-5xl font-black">{t("howItWorks")}</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-8">
            {[
              { n: "01", title: "Locate", desc: "Open ChargePoint India. Allow location or enter a city. See every active station within range, with live availability." },
              { n: "02", title: "Reserve", desc: "Choose your charger type, pick an available slot, set your duration. Confirm in under 30 seconds." },
              { n: "03", title: "Charge", desc: "Navigate to the station. Your slot is held. Plug in, charge up, and track progress from your dashboard." },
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

      {/* ─── LANGUAGE STRIP ─── */}
      <section className="bg-[#07091a] text-white py-16">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
            <div>
              <p className="text-xs font-bold tracking-[0.25em] uppercase text-[#ef4444]/70 mb-2">Built for Bharat</p>
              <h2 className="text-3xl lg:text-4xl font-black">भारत की भाषा में</h2>
              <p className="text-white/40 text-sm mt-2 max-w-sm">Use ChargePoint India in Hindi, Tamil, Telugu, Bengali, Punjabi, and 18+ more Indian languages.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {["हिन्दी","தமிழ்","తెలుగు","বাংলা","ਪੰਜਾਬੀ","ಕನ್ನಡ","മലയാളം","ଓଡ଼ିଆ"].map((l) => (
                <span key={l} className="px-3 py-1.5 text-sm font-semibold bg-white/8 border border-white/10 rounded-sm hover:bg-[#ef4444]/15 hover:border-[#ef4444]/30 transition-colors cursor-default">{l}</span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ─── CTA ─── */}
      <section className="py-24 bg-background">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <div className="inline-flex items-center gap-2 text-primary text-xs font-bold tracking-[0.25em] uppercase mb-4">
            <div className="w-4 h-px bg-primary" />Zero Queue. Always.<div className="w-4 h-px bg-primary" />
          </div>
          <h2 className="text-4xl lg:text-5xl font-black leading-tight mb-4">{t("ctaTitle")}</h2>
          <p className="text-muted-foreground mb-10 max-w-lg mx-auto">{t("ctaSubtitle")}</p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Link href="/register">
              <button data-testid="button-cta-register" className="flex items-center gap-2 bg-foreground text-background font-bold px-8 py-3.5 rounded-sm hover:bg-foreground/85 transition-colors text-sm uppercase tracking-wider">
                Create Account <ArrowRight className="h-4 w-4" />
              </button>
            </Link>
            <Link href="/stations">
              <button data-testid="button-cta-stations" className="flex items-center gap-2 border border-border text-foreground font-bold px-8 py-3.5 rounded-sm hover:bg-muted transition-colors text-sm uppercase tracking-wider">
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
              <span className="font-black text-sm uppercase tracking-tight">ChargePoint<span className="text-primary"> India</span></span>
            </div>
            <p className="text-xs text-muted-foreground">Powering India's EV Revolution — Vision 2047</p>
            <div className="flex gap-6 text-xs text-muted-foreground">
              {["/map", "/stations", "/dashboard", "/admin"].map((href) => (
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
