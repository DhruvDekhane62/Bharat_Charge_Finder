import { Link } from "wouter";
import { Zap, MapPin, Clock, Brain, Globe2, ChevronRight, Bolt, Users, Building2, Battery } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLang } from "@/contexts/LanguageContext";
import { useGetStationsSummary } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";

function StatCard({ value, label, icon: Icon }: { value: string | number; label: string; icon: React.ElementType }) {
  return (
    <div className="flex flex-col items-center gap-1 p-4">
      <div className="flex items-center gap-2">
        <Icon className="h-5 w-5 text-primary" />
        <span className="text-3xl font-black tabular-nums">{value}</span>
      </div>
      <span className="text-sm text-muted-foreground font-medium">{label}</span>
    </div>
  );
}

const languages = [
  { code: "हि", name: "Hindi" },
  { code: "த", name: "Tamil" },
  { code: "తె", name: "Telugu" },
  { code: "বা", name: "Bengali" },
  { code: "ਪੰ", name: "Punjabi" },
  { code: "ಕ", name: "Kannada" },
  { code: "മ", name: "Malayalam" },
  { code: "ଓ", name: "Odia" },
];

export default function Landing() {
  const { t } = useLang();
  const { data: summary, isLoading } = useGetStationsSummary();

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-green-950 to-slate-900 text-white">
        {/* Animated background orbs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-primary/20 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-1/3 right-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: "1s" }} />
          <div className="absolute top-1/2 left-1/2 w-48 h-48 bg-primary/10 rounded-full blur-2xl" />
        </div>

        {/* Grid overlay */}
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: "linear-gradient(rgba(34,197,94,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(34,197,94,0.3) 1px, transparent 1px)",
            backgroundSize: "60px 60px",
          }}
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-36">
          <div className="max-w-3xl">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/30 rounded-full px-4 py-1.5 mb-6 text-sm font-medium text-primary">
              <Zap className="h-3.5 w-3.5 fill-primary" />
              India's #1 EV Charging Platform
            </div>

            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black leading-[0.95] mb-6 tracking-tight">
              {t("hero_title")}
            </h1>
            <p className="text-lg sm:text-xl text-slate-300 mb-10 max-w-2xl leading-relaxed">
              {t("hero_subtitle")}
            </p>

            <div className="flex flex-wrap gap-4">
              <Link href="/map">
                <Button
                  size="lg"
                  className="bg-primary hover:bg-primary/90 text-white font-bold px-8 py-3 h-auto text-base shadow-lg shadow-primary/25"
                  data-testid="button-hero-cta"
                >
                  <MapPin className="h-5 w-5 mr-2" />
                  {t("hero_cta")}
                </Button>
              </Link>
              <Link href="/stations">
                <Button
                  size="lg"
                  variant="outline"
                  className="border-white/30 text-white hover:bg-white/10 font-bold px-8 py-3 h-auto text-base"
                  data-testid="button-hero-cta2"
                >
                  {t("hero_cta2")}
                  <ChevronRight className="h-5 w-5 ml-1" />
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom wave */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 60" className="w-full fill-background">
            <path d="M0,30 C360,60 1080,0 1440,30 L1440,60 L0,60 Z" />
          </svg>
        </div>
      </section>

      {/* Stats Bar */}
      <section className="bg-background border-b border-border py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {isLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-16 rounded-lg" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-5 divide-x divide-border">
              <StatCard
                value={summary?.totalStations ?? 1200}
                label={t("stations")}
                icon={Building2}
              />
              <StatCard
                value={summary?.totalSlots ?? 6800}
                label={t("slots")}
                icon={Battery}
              />
              <StatCard
                value={summary?.availableNow ?? 3400}
                label={t("availableNow")}
                icon={Zap}
              />
              <StatCard
                value={summary?.citiesCovered ?? 48}
                label={t("cities")}
                icon={MapPin}
              />
              <StatCard
                value={summary?.totalEVsServed ? `${(summary.totalEVsServed / 1000).toFixed(0)}K+` : "50K+"}
                label={t("totalEVs")}
                icon={Users}
              />
            </div>
          )}
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-black mb-4">{t("features")}</h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Built ground-up for India's EV ecosystem — from Leh to Kanyakumari
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: Zap,
                title: t("feat1"),
                desc: t("feat1desc"),
                color: "text-green-500",
                bg: "bg-green-500/10",
              },
              {
                icon: Clock,
                title: t("feat2"),
                desc: t("feat2desc"),
                color: "text-cyan-500",
                bg: "bg-cyan-500/10",
              },
              {
                icon: Brain,
                title: t("feat3"),
                desc: t("feat3desc"),
                color: "text-purple-500",
                bg: "bg-purple-500/10",
              },
              {
                icon: Globe2,
                title: t("feat4"),
                desc: t("feat4desc"),
                color: "text-orange-500",
                bg: "bg-orange-500/10",
              },
            ].map((f, i) => {
              const Icon = f.icon;
              return (
                <div
                  key={i}
                  className="group bg-card border border-card-border rounded-2xl p-6 hover:border-primary/40 hover:shadow-md transition-all"
                  data-testid={`card-feature-${i}`}
                >
                  <div className={`inline-flex p-3 rounded-xl ${f.bg} mb-4`}>
                    <Icon className={`h-6 w-6 ${f.color}`} />
                  </div>
                  <h3 className="font-bold text-lg mb-2">{f.title}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 bg-muted/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-black mb-4">{t("howItWorks")}</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { num: "01", title: t("step1"), desc: t("step1desc"), icon: MapPin },
              { num: "02", title: t("step2"), desc: t("step2desc"), icon: Clock },
              { num: "03", title: t("step3"), desc: t("step3desc"), icon: Zap },
            ].map((step, i) => {
              const Icon = step.icon;
              return (
                <div key={i} className="relative flex flex-col items-center text-center" data-testid={`step-${i + 1}`}>
                  {i < 2 && (
                    <div className="hidden md:block absolute top-8 left-[calc(50%+3rem)] w-[calc(100%-6rem)] h-px border-t-2 border-dashed border-primary/30" />
                  )}
                  <div className="relative mb-4">
                    <div className="w-16 h-16 rounded-2xl bg-primary flex items-center justify-center shadow-lg shadow-primary/25">
                      <Icon className="h-7 w-7 text-white" />
                    </div>
                    <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-background border-2 border-primary flex items-center justify-center text-xs font-black text-primary">
                      {step.num.slice(1)}
                    </div>
                  </div>
                  <h3 className="font-bold text-xl mb-3">{step.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">{step.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Multilingual Showcase */}
      <section className="py-20 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-flex items-center gap-2 bg-orange-500/10 border border-orange-500/30 rounded-full px-4 py-1.5 mb-6 text-sm font-medium text-orange-500">
                <Globe2 className="h-3.5 w-3.5" />
                Multilingual Support
              </div>
              <h2 className="text-3xl sm:text-4xl font-black mb-4">{t("multilingualTitle")}</h2>
              <p className="text-muted-foreground text-lg leading-relaxed mb-6">
                {t("multilingualSubtitle")}
              </p>
              <Link href="/register">
                <Button data-testid="button-multilingual-cta">
                  {t("getStarted")}
                  <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </Link>
            </div>
            <div className="grid grid-cols-4 gap-3">
              {languages.map((lang) => (
                <div
                  key={lang.code}
                  className="bg-card border border-card-border rounded-xl p-4 text-center hover:border-primary/40 hover:bg-primary/5 transition-all cursor-default"
                  data-testid={`lang-card-${lang.name}`}
                >
                  <div className="text-2xl font-black text-primary mb-1">{lang.code}</div>
                  <div className="text-xs text-muted-foreground">{lang.name}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* AI Journey Planner CTA */}
      <section className="py-20 bg-gradient-to-r from-green-900/30 via-slate-900/60 to-cyan-900/30 border-y border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex p-3 rounded-2xl bg-purple-500/10 border border-purple-500/20 mb-6">
            <Brain className="h-8 w-8 text-purple-400" />
          </div>
          <h2 className="text-3xl sm:text-4xl font-black mb-4">AI-Powered Journey Planning</h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto mb-4">
            Tell us your destination and we'll plan the perfect charging stops along your route — with dynamic pricing, demand predictions, and real-time availability.
          </p>
          <div className="flex flex-wrap gap-3 justify-center mb-8">
            {["Demand Prediction", "Dynamic Pricing", "Route Optimization", "Peak Hour Alerts"].map((tag) => (
              <span key={tag} className="px-3 py-1.5 rounded-full bg-purple-500/10 border border-purple-500/20 text-sm text-purple-400 font-medium">
                {tag}
              </span>
            ))}
          </div>
          <Link href="/map">
            <Button size="lg" className="font-bold" data-testid="button-ai-planner">
              <Brain className="h-5 w-5 mr-2" />
              Try AI Journey Planner
            </Button>
          </Link>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-20 bg-background">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <h2 className="text-4xl sm:text-5xl font-black mb-4">{t("ctaTitle")}</h2>
          <p className="text-muted-foreground text-lg mb-8">{t("ctaSubtitle")}</p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link href="/register">
              <Button size="lg" className="font-bold px-8" data-testid="button-cta-register">
                <Zap className="h-5 w-5 mr-2" />
                {t("getStarted")}
              </Button>
            </Link>
            <Link href="/stations">
              <Button size="lg" variant="outline" className="font-bold px-8" data-testid="button-cta-stations">
                {t("learnMore")}
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-muted/40 border-t border-border py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="bg-primary p-1.5 rounded-lg">
                <Zap className="h-4 w-4 text-white fill-white" />
              </div>
              <span className="font-black">ChargePoint<span className="text-primary"> India</span></span>
            </div>
            <p className="text-sm text-muted-foreground">
              Built for Vision 2047 — Powering India's EV Revolution
            </p>
            <div className="flex gap-4 text-sm text-muted-foreground">
              <Link href="/map"><span className="hover:text-primary cursor-pointer transition-colors">Map</span></Link>
              <Link href="/stations"><span className="hover:text-primary cursor-pointer transition-colors">Stations</span></Link>
              <Link href="/dashboard"><span className="hover:text-primary cursor-pointer transition-colors">Dashboard</span></Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
