import { Link, useLocation } from "wouter";
import { Zap, MapPin, List, LayoutDashboard, Settings, LogIn, UserPlus, Menu, X } from "lucide-react";
import { useState } from "react";
import { useLang } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/button";

export default function Navbar() {
  const { t, lang, setLang } = useLang();
  const [location] = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const navLinks = [
    { href: "/map", label: t("map"), icon: MapPin },
    { href: "/stations", label: t("findStations"), icon: List },
    { href: "/dashboard", label: t("dashboard"), icon: LayoutDashboard },
    { href: "/admin", label: t("admin"), icon: Settings },
  ];

  const isActive = (href: string) => location === href;

  return (
    <nav className="sticky top-0 z-50 border-b border-border bg-background/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/">
            <div className="flex items-center gap-2 cursor-pointer group" data-testid="link-logo">
              <div className="relative">
                <div className="absolute inset-0 bg-primary rounded-lg blur-sm opacity-40 group-hover:opacity-60 transition-opacity" />
                <div className="relative bg-primary p-1.5 rounded-lg">
                  <Zap className="h-5 w-5 text-white fill-white" />
                </div>
              </div>
              <div>
                <span className="font-black text-lg tracking-tight">ChargePoint</span>
                <span className="font-black text-lg tracking-tight text-primary"> India</span>
              </div>
            </div>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => {
              const Icon = link.icon;
              return (
                <Link key={link.href} href={link.href}>
                  <div
                    data-testid={`link-${link.href.slice(1)}`}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors cursor-pointer ${
                      isActive(link.href)
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:text-foreground hover:bg-muted"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {link.label}
                  </div>
                </Link>
              );
            })}
          </div>

          {/* Right side */}
          <div className="hidden md:flex items-center gap-2">
            {/* Language toggle */}
            <button
              data-testid="button-lang-toggle"
              onClick={() => setLang(lang === "en" ? "hi" : "en")}
              className="px-3 py-1.5 rounded-md text-sm font-semibold border border-border hover:bg-muted transition-colors"
            >
              {lang === "en" ? "हि" : "EN"}
            </button>
            <Link href="/login">
              <Button variant="outline" size="sm" data-testid="button-login">
                <LogIn className="h-4 w-4 mr-1.5" />
                {t("login")}
              </Button>
            </Link>
            <Link href="/register">
              <Button size="sm" data-testid="button-register">
                <UserPlus className="h-4 w-4 mr-1.5" />
                {t("register")}
              </Button>
            </Link>
          </div>

          {/* Mobile menu button */}
          <button
            className="md:hidden p-2 rounded-md hover:bg-muted"
            onClick={() => setMenuOpen(!menuOpen)}
            data-testid="button-mobile-menu"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden border-t border-border bg-background px-4 py-3 space-y-1">
          {navLinks.map((link) => {
            const Icon = link.icon;
            return (
              <Link key={link.href} href={link.href}>
                <div
                  onClick={() => setMenuOpen(false)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium cursor-pointer ${
                    isActive(link.href)
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {link.label}
                </div>
              </Link>
            );
          })}
          <div className="flex items-center gap-2 pt-2 border-t border-border">
            <button
              onClick={() => setLang(lang === "en" ? "hi" : "en")}
              className="px-3 py-1.5 rounded-md text-sm font-semibold border border-border hover:bg-muted"
            >
              {lang === "en" ? "हि" : "EN"}
            </button>
            <Link href="/login">
              <Button variant="outline" size="sm" onClick={() => setMenuOpen(false)}>
                {t("login")}
              </Button>
            </Link>
            <Link href="/register">
              <Button size="sm" onClick={() => setMenuOpen(false)}>
                {t("register")}
              </Button>
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
}
