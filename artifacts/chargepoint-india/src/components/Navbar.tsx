import { Link, useLocation } from "wouter";
import { Zap, Menu, X } from "lucide-react";
import { useState } from "react";
import { useLang } from "@workspace/ui";
import { useAuth } from "@/contexts/AuthContext";

export default function Navbar() {
  const { t, lang, setLang } = useLang();
  const { isAuthenticated, isAdmin, user, logout } = useAuth();
  const [location] = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const navLinks = [
    { href: "/map", label: "Map" },
    { href: "/stations", label: "Stations" },
    ...(isAuthenticated ? [{ href: "/dashboard", label: "Dashboard" }] : []),
    ...(isAdmin ? [{ href: "/admin", label: "Admin Portal" }] : []),
  ];

  const isActive = (href: string) => location === href;

  return (
    <nav className="sticky top-0 z-50 bg-card/95 backdrop-blur-sm border-b border-border">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="flex items-center justify-between h-14">
          <Link href="/">
            <div className="flex items-center gap-2 cursor-pointer" data-testid="link-logo">
              <Zap className="h-4 w-4 fill-primary text-primary"/>
              <span className="font-black text-base tracking-tight uppercase">
                ChargePoint<span className="text-primary"> India</span>
              </span>
            </div>
          </Link>

          <div className="hidden md:flex items-center gap-6">
            {navLinks.map(link=>(
              <Link key={link.href} href={link.href}>
                <span data-testid={`link-${link.href.slice(1)}`}
                  className={`text-sm font-medium cursor-pointer transition-colors ${isActive(link.href)?"text-foreground":"text-muted-foreground hover:text-foreground"}`}
                >{link.label}</span>
              </Link>
            ))}
          </div>

          <div className="hidden md:flex items-center gap-4">
            <button data-testid="button-lang-toggle" onClick={()=>setLang(lang==="en"?"hi":"en")}
              className="text-sm font-semibold text-muted-foreground hover:text-foreground transition-colors mr-2"
            >{lang==="en"?"हि":"EN"}</button>
            
            {!isAuthenticated ? (
              <>
                <Link href="/login">
                  <span className="text-sm font-medium text-muted-foreground hover:text-foreground cursor-pointer transition-colors" data-testid="button-login">{t("login")}</span>
                </Link>
                <Link href="/register">
                  <button data-testid="button-register" className="text-sm font-bold px-4 py-1.5 bg-primary text-white rounded-sm hover:bg-primary/90 transition-colors">
                    {t("register")} →
                  </button>
                </Link>
              </>
            ) : (
              <div className="flex items-center gap-4">
                <div className="flex flex-col items-end">
                  <span className="text-xs font-bold text-foreground leading-none">{user?.name}</span>
                  <span className="text-[10px] text-muted-foreground leading-none mt-1 capitalize">{user?.role}</span>
                </div>
                <button 
                  onClick={logout}
                  className="text-sm font-bold px-4 py-1.5 border border-border rounded-sm hover:bg-accent transition-colors"
                >
                  Logout
                </button>
              </div>
            )}
          </div>

          <button className="md:hidden text-muted-foreground" onClick={()=>setMenuOpen(!menuOpen)} data-testid="button-mobile-menu">
            {menuOpen ? <X className="h-5 w-5"/> : <Menu className="h-5 w-5"/>}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="md:hidden border-t border-border bg-card px-6 py-4 space-y-3">
          {navLinks.map(link=>(
            <Link key={link.href} href={link.href}>
              <div onClick={()=>setMenuOpen(false)} className={`text-sm font-medium py-1.5 cursor-pointer transition-colors ${isActive(link.href)?"text-foreground":"text-muted-foreground"}`}>
                {link.label}
              </div>
            </Link>
          ))}
          <div className="flex flex-col gap-3 pt-2 border-t border-border">
            <button onClick={()=>setLang(lang==="en"?"hi":"en")} className="text-sm font-semibold text-muted-foreground text-left px-0">{lang==="en"?"Change to Hindi":"EN Language"}</button>
            
            {!isAuthenticated ? (
              <>
                <Link href="/login"><span onClick={()=>setMenuOpen(false)} className="text-sm text-muted-foreground cursor-pointer">{t("login")}</span></Link>
                <Link href="/register">
                  <button onClick={()=>setMenuOpen(false)} className="text-sm font-bold px-3 py-1.5 bg-primary text-white rounded-sm w-full text-left">{t("register")} →</button>
                </Link>
              </>
            ) : (
              <>
                <div className="py-1">
                  <p className="text-sm font-bold text-foreground">{user?.name}</p>
                  <p className="text-xs text-muted-foreground capitalize">{user?.role}</p>
                </div>
                <button 
                  onClick={() => { logout(); setMenuOpen(false); }}
                  className="text-sm font-bold px-3 py-1.5 border border-border rounded-sm w-full text-left"
                >
                  Logout
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
