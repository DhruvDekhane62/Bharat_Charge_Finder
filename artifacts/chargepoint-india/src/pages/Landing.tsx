import { Link } from "wouter";
import { Zap, ArrowRight, MapPin, Check } from "lucide-react";
import { useLang } from "@/contexts/LanguageContext";
import { useGetStationsSummary } from "@workspace/api-client-react";
import { motion } from "framer-motion";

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

const fadeIn = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6 } }
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

export default function Landing() {
  const { t } = useLang();
  const { data: summary } = useGetStationsSummary();

  return (
    <div className="min-h-screen bg-background text-foreground">

      {/* ════ HERO — two-column split ════ */}
      <section className="relative overflow-hidden" style={{ minHeight: "92vh" }}>
        {/* Subtle starfield */}
        <div className="absolute inset-0 pointer-events-none">
          {[[8,6],[22,14],[38,5],[52,11],[68,8],[82,3],[92,17],[14,24],[47,19],[71,21],[86,9],[28,29],[57,27],[76,15],[4,34],[24,39],[62,37],[89,31],[41,44],[11,41]].map(([l,t],i)=>(
            <div key={i} className="absolute rounded-full bg-primary"
              style={{ left:`${l}%`, top:`${t}%`, width:i%3===0?"2px":"1px", height:i%3===0?"2px":"1px",
                opacity:0.15+(i%4)*0.08,
                animation:`starTwinkle ${2+(i%3)}s ease-in-out infinite`,
                animationDelay:`${i*0.3}s` }}
            />
          ))}
        </div>

        {/* Horizon glow */}
        <div className="absolute bottom-0 left-0 right-0 pointer-events-none"
          style={{ height:"60%", background:"radial-gradient(ellipse 80% 50% at 50% 100%, rgba(var(--primary-rgb),0.15) 0%, rgba(var(--secondary-rgb),0.05) 50%, transparent 100%)" }}
        />

        {/* Main two-column layout */}
        <motion.div 
          initial="hidden"
          animate="visible"
          variants={staggerContainer}
          className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8 flex flex-col lg:flex-row items-center gap-12 lg:gap-0 pt-20 pb-12 lg:pt-0 lg:pb-0" 
          style={{ minHeight: "92vh" }}
        >

          {/* ── LEFT: Text content ─────────────────────── */}
          <div className="flex-1 flex flex-col justify-center lg:pr-12 text-center lg:text-left z-10">
            <motion.div variants={fadeIn} className="flex items-center justify-center lg:justify-start gap-3 mb-6">
              <span className="w-8 h-px bg-primary/50" />
              <p className="text-primary font-bold tracking-[0.4em] uppercase text-[10px]">
                India's Premium EV Network
              </p>
            </motion.div>

            <motion.h1 variants={fadeIn} className="text-5xl sm:text-6xl xl:text-7xl font-black leading-[1.05] tracking-tight">
              Empowering the <br />
              <span className="text-gradient">EV Revolution</span>
            </motion.h1>

            <motion.p variants={fadeIn} className="mt-8 text-muted-foreground text-lg max-w-lg mx-auto lg:mx-0 leading-relaxed font-medium">
              Join <span className="text-foreground font-bold">{summary?.totalStations ?? 12}+</span> certified stations across <span className="text-foreground font-bold">{summary?.citiesCovered ?? 8}</span> cities. 
              Seamless booking. Intelligent analytics. Pure power.
            </motion.p>

            {/* CTA buttons */}
            <motion.div variants={fadeIn} className="flex flex-wrap gap-4 justify-center lg:justify-start mt-10">
              <Link href="/map">
                <button data-testid="button-hero-cta"
                  className="group relative flex items-center gap-3 bg-primary text-white font-bold px-8 py-4 rounded-xl hover:scale-105 transition-all duration-300 shadow-2xl shadow-primary/25 overflow-hidden">
                  <div className="absolute inset-0 bg-white/20 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-500" />
                  <MapPin className="h-5 w-5" /> 
                  <span className="relative z-10 uppercase tracking-widest text-xs">Find Stations</span>
                </button>
              </Link>
              <Link href="/stations">
                <button data-testid="button-hero-cta2"
                  className="flex items-center gap-3 glass-panel font-bold px-8 py-4 rounded-xl hover:scale-105 transition-all duration-300 border border-white/10 hover:border-primary/50 group uppercase tracking-widest text-xs">
                  Browse Network 
                  <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </button>
              </Link>
            </motion.div>

            {/* Live Stats Strip */}
            <motion.div variants={fadeIn} className="mt-12 flex items-center justify-center lg:justify-start gap-8 opacity-70">
               <div className="flex flex-col">
                  <span className="text-2xl font-black tabular-nums">{summary?.availableNow ?? 40}</span>
                  <span className="text-[10px] uppercase tracking-tighter font-bold text-primary">Available Now</span>
               </div>
               <div className="w-px h-8 bg-border" />
               <div className="flex flex-col">
                  <span className="text-2xl font-black tabular-nums">{summary?.totalSlots ?? 68}</span>
                  <span className="text-[10px] uppercase tracking-tighter font-bold text-primary">Points Online</span>
               </div>
            </motion.div>
          </div>

          {/* ── RIGHT: Visual Scene ──────────────────── */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.9, x: 20 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            transition={{ duration: 1, ease: "easeOut" }}
            className="flex-1 items-center justify-center relative hidden lg:flex"
          >
            <div className="relative w-full max-w-[550px] aspect-square">
               {/* Decorative Circles */}
               <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[110%] h-[110%] border border-primary/10 rounded-full animate-[spin_20s_linear_infinite]" />
               <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90%] h-[90%] border border-primary/20 rounded-full animate-[spin_15s_linear_infinite_reverse] border-dashed" />
               
               {/* Main Visual Container */}
               <div className="relative z-10 w-full h-full glass-panel rounded-[2rem] overflow-hidden border border-white/10 shadow-[0_0_100px_rgba(var(--primary-rgb),0.1)] group">
                  <img 
                    src="/hero-ev.png" 
                    alt="Premium EV Charging" 
                    className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110 opacity-90"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent opacity-60" />
               </div>

               {/* Floating Premium Badges */}
               <motion.div 
                 animate={{ y: [0, -10, 0] }}
                 transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                 className="absolute -top-6 -right-6 glass-panel p-4 rounded-2xl border border-white/10 shadow-2xl z-20"
               >
                 <div className="flex items-center gap-3">
                   <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center text-primary glow-primary">
                     <Zap className="h-5 w-5 fill-primary" />
                   </div>
                   <div>
                     <p className="text-[10px] font-black uppercase tracking-widest text-primary">Status</p>
                     <p className="text-xs font-bold">100% Reliable</p>
                   </div>
                 </div>
               </motion.div>

               <motion.div 
                 animate={{ y: [0, 10, 0] }}
                 transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                 className="absolute -bottom-6 -left-6 glass-panel p-4 rounded-2xl border border-white/10 shadow-2xl z-20"
               >
                 <div className="flex items-center gap-3">
                   <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center text-primary glow-primary">
                     <MapPin className="h-5 w-5" />
                   </div>
                   <div>
                     <p className="text-[10px] font-black uppercase tracking-widest text-primary">Coverage</p>
                     <p className="text-xs font-bold">PAN India</p>
                   </div>
                 </div>
               </motion.div>
            </div>
          </motion.div>
        </motion.div>

        <style>{`
          @keyframes starTwinkle { 0%,100%{opacity:.1} 50%{opacity:.5} }
        `}</style>
      </section>

      {/* ════ CHARGER LINEUP ════ */}
      <section className="py-24 lg:py-32 relative overflow-hidden bg-background">
        <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-border to-transparent" />
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="text-center mb-20">
            <motion.p 
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              className="text-primary font-black tracking-[0.4em] uppercase text-[10px] mb-4"
            >
              Charging Solutions
            </motion.p>
            <motion.h2 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              className="text-4xl lg:text-6xl font-black"
            >
              Tailored for every <span className="text-gradient">Journey</span>
            </motion.h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {chargerLineup.map((item, i) => (
              <motion.div 
                key={i} 
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className={`group glass-panel p-10 rounded-3xl border border-white/5 hover:border-primary/50 transition-all duration-500 card-hover relative flex flex-col ${item.featured ? "scale-105 z-10 shadow-[0_0_50px_rgba(var(--primary-rgb),0.15)] border-primary/30" : ""}`}
              >
                {item.featured && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-primary text-white text-[9px] font-black px-6 py-1.5 uppercase tracking-widest rounded-full shadow-lg glow-primary">
                    Most Popular
                  </div>
                )}
                
                <div className="mb-8">
                   <div className="text-[10px] font-black tracking-widest uppercase text-primary/60 mb-2">{item.tag}</div>
                   <h3 className="text-2xl font-black">{item.name}</h3>
                   <p className="text-muted-foreground text-sm font-medium mt-1">{item.subtitle}</p>
                </div>

                <div className="mb-8">
                   <div className="text-xs text-muted-foreground font-bold uppercase tracking-widest mb-1 opacity-50">Base Price</div>
                   <div className="flex items-baseline gap-1">
                      <span className="text-5xl font-black">₹{item.price}</span>
                      <span className="text-muted-foreground text-sm">/kWh</span>
                   </div>
                </div>

                <div className="space-y-4 mb-10 flex-1">
                  {item.features.map((f, j) => (
                    <div key={j} className="flex items-center gap-3 text-sm font-medium text-muted-foreground group-hover:text-foreground transition-colors">
                      <div className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all">
                        <Check className="h-3 w-3"/>
                      </div>
                      {f}
                    </div>
                  ))}
                </div>

                <Link href={item.href}>
                  <button className="w-full bg-foreground text-background hover:bg-primary hover:text-white font-black py-4 px-6 rounded-2xl text-xs uppercase tracking-widest transition-all duration-300 shadow-xl group-hover:shadow-primary/20 flex items-center justify-between">
                    {item.cta}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ════ NETWORK CITIES ════ */}
      <section className="py-24 border-y border-white/5 bg-background relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_50%,rgba(var(--primary-rgb),0.03),transparent_40%)]" />
        <div className="max-w-7xl mx-auto px-6 lg:px-8 mb-16 flex flex-col md:flex-row md:items-end justify-between gap-8">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
          >
            <p className="text-primary font-black tracking-[0.4em] uppercase text-[10px] mb-4">Our Network</p>
            <h2 className="text-4xl lg:text-5xl font-black">Expanding across <br/><span className="text-gradient">Bharat</span></h2>
          </motion.div>
          <motion.p 
             initial={{ opacity: 0 }}
             whileInView={{ opacity: 1 }}
             className="text-muted-foreground max-w-sm text-sm font-medium leading-relaxed"
          >
             Presence in all major metro cities and growing rapidly. Find a charger wherever you go.
          </motion.p>
        </div>
        
        <div className="relative group">
           <div className="absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-background to-transparent z-10 pointer-events-none" />
           <div className="absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-background to-transparent z-10 pointer-events-none" />
           
           <div className="flex gap-6 overflow-x-auto no-scrollbar px-6 lg:px-8 pb-8">
             {cities.map((city, i) => (
               <Link key={i} href={`/stations?city=${city}`}>
                 <motion.div 
                   whileHover={{ y: -8, borderColor: "rgba(var(--primary-rgb), 0.5)" }}
                   className="flex-shrink-0 w-64 glass-panel p-8 rounded-[2rem] border border-white/5 transition-all duration-500 cursor-pointer group shadow-xl hover:shadow-primary/10"
                 >
                   <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary mb-6 group-hover:scale-110 transition-transform duration-500">
                     <Zap className="h-6 w-6 fill-primary" />
                   </div>
                   <div className="font-black text-2xl mb-2">{city}</div>
                   <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-primary opacity-60">
                     <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse shadow-[0_0_8px_rgba(var(--primary-rgb),1)]" /> 
                     Active Network
                   </div>
                 </motion.div>
               </Link>
             ))}
           </div>
        </div>
      </section>

      {/* ════ HOW IT WORKS ════ */}
      <section className="py-24 lg:py-32 bg-background relative">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row gap-20">
             <div className="lg:w-1/3">
                <p className="text-primary font-black tracking-[0.4em] uppercase text-[10px] mb-4">The Process</p>
                <h2 className="text-4xl lg:text-6xl font-black mb-8 leading-tight">Simple. <br />Fast. <br /><span className="text-gradient">Premium.</span></h2>
                <p className="text-muted-foreground text-lg leading-relaxed font-medium">We've refined every step of the charging experience to be as smooth as the drive itself.</p>
             </div>
             
             <div className="lg:w-2/3 grid grid-cols-1 md:grid-cols-2 gap-12">
               {[
                 { n:"01", title:"Locate", desc:"Open ChargePoint India. See every active station with real-time status and distance from you." },
                 { n:"02", title:"Reserve", desc:"Choose your slot and duration. Confirm in seconds. No more waiting in lines." },
                 { n:"03", title:"Navigate", desc:"Seamless integration with Google Maps to guide you to your reserved charger." },
                 { n:"04", title:"Charge", desc:"Plug in and relax. Track charging speed and cost live from your premium dashboard." },
               ].map((step, i) => (
                 <motion.div 
                   key={i} 
                   initial={{ opacity: 0, y: 20 }}
                   whileInView={{ opacity: 1, y: 0 }}
                   viewport={{ once: true }}
                   transition={{ delay: i * 0.1 }}
                   className="relative pl-16 group"
                 >
                   <div className="absolute left-0 top-0 text-5xl font-black text-primary/10 group-hover:text-primary/30 transition-colors duration-500 select-none italic">{step.n}</div>
                   <div className="relative z-10">
                     <h3 className="text-2xl font-black mb-3">{step.title}</h3>
                     <p className="text-muted-foreground leading-relaxed text-sm font-medium">{step.desc}</p>
                   </div>
                 </motion.div>
               ))}
             </div>
          </div>
        </div>
      </section>

      {/* ════ MULTILINGUAL STRIP ════ */}
      <section className="relative overflow-hidden py-24 bg-card/30 border-y border-white/5">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-primary/5 blur-[120px] rounded-full pointer-events-none" />
        <div className="max-w-7xl mx-auto px-6 lg:px-8 relative z-10">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-16">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              className="lg:w-1/2 text-center lg:text-left"
            >
              <p className="text-primary font-black tracking-[0.4em] uppercase text-[10px] mb-4">Built for Bharat</p>
              <h2 className="text-5xl lg:text-7xl font-black mb-6">भारत की <span className="text-gradient">भाषा में</span></h2>
              <p className="text-muted-foreground text-xl leading-relaxed font-medium">Use ChargePoint India in Hindi, Tamil, Telugu, and 15+ more Indian languages. Inclusivity is at our core.</p>
            </motion.div>
            
            <div className="lg:w-1/2 flex flex-wrap gap-4 justify-center">
              {["हिन्दी","தமிழ்","తెలుగు","বাংলা","ਪੰਜਾਬੀ","ಕನ್ನಡ","മലയാളം","मराठी"].map((l, i)=>(
                <motion.span 
                  key={l} 
                  initial={{ opacity: 0, scale: 0.8 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.05 }}
                  whileHover={{ scale: 1.1, borderColor: "rgba(var(--primary-rgb), 0.5)", backgroundColor: "rgba(var(--primary-rgb), 0.1)" }}
                  className="px-8 py-4 text-sm font-black glass-panel border border-white/5 rounded-2xl transition-all cursor-default shadow-lg"
                >
                  {l}
                </motion.span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ════ FINAL CTA ════ */}
      <section className="py-32 lg:py-48 bg-background relative overflow-hidden">
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[1000px] h-[600px] bg-primary/10 blur-[150px] rounded-full translate-y-1/2 pointer-events-none" />
        <div className="max-w-4xl mx-auto px-6 text-center relative z-10">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            className="text-6xl lg:text-8xl font-black leading-none mb-10 tracking-tight"
          >
            Drive into the <br /><span className="text-gradient">Future</span>
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-muted-foreground text-xl mb-14 max-w-2xl mx-auto font-medium"
          >
            Ready to experience the most reliable charging network in the country? Join thousands of EV owners today.
          </motion.p>
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="flex flex-wrap gap-6 justify-center"
          >
            <Link href="/register">
              <button className="group relative bg-primary text-white font-black px-12 py-6 rounded-2xl hover:scale-105 transition-all duration-300 shadow-2xl shadow-primary/25 overflow-hidden text-xs uppercase tracking-widest">
                <div className="absolute inset-0 bg-white/20 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-500" />
                <span className="relative z-10 flex items-center gap-3">
                  Get Started <ArrowRight className="h-5 w-5"/>
                </span>
              </button>
            </Link>
            <Link href="/stations">
              <button className="glass-panel text-foreground font-black px-12 py-6 rounded-2xl border border-white/10 hover:border-primary/50 transition-all duration-300 text-xs uppercase tracking-widest hover:scale-105">
                Explore Stations
              </button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* ════ FOOTER ════ */}
      <footer className="border-t border-border py-16 bg-card relative z-10">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-12">
            <div className="flex flex-col items-center md:items-start gap-4">
              <div className="flex items-center gap-3">
                <div className="bg-primary p-2 rounded-lg">
                  <Zap className="h-6 w-6 text-white fill-white"/>
                </div>
                <span className="font-black text-2xl uppercase tracking-tighter">ChargePoint<span className="text-primary"> India</span></span>
              </div>
              <p className="text-sm text-muted-foreground">Powering India's EV Revolution — Vision 2047</p>
            </div>
            
            <div className="flex flex-wrap justify-center gap-10 text-sm font-bold uppercase tracking-widest text-muted-foreground">
              {["/map","/stations","/dashboard","/admin"].map(href=>(
                <Link key={href} href={href}>
                  <span className="hover:text-primary cursor-pointer transition-all hover:translate-y-[-2px]">{href.slice(1)}</span>
                </Link>
              ))}
            </div>

            <div className="flex gap-6">
              {/* Social icons could go here */}
              <div className="text-xs text-muted-foreground font-medium opacity-60">© 2026 Bharat Charge Finder. All rights reserved.</div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
