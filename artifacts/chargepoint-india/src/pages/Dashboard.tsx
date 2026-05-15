import { useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Zap, Clock, CheckCircle2, XCircle, Loader2, Calendar, Battery, ArrowRight, MapPin, CreditCard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useListBookings, useCancelBooking, getListBookingsQueryKey } from "@workspace/api-client-react";
import { useLang } from "@/contexts/LanguageContext";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

const statusConfig: Record<string, { icon: React.ElementType; color: string; bg: string; label: string }> = {
  confirmed: { icon: CheckCircle2, color: "text-green-400", bg: "bg-green-500/10", label: "Confirmed" },
  completed:  { icon: CheckCircle2, color: "text-blue-400",  bg: "bg-blue-500/10",  label: "Completed" },
  pending:    { icon: Clock,        color: "text-yellow-400",bg: "bg-yellow-500/10",label: "Pending" },
  cancelled:  { icon: XCircle,      color: "text-red-400",   bg: "bg-red-500/10",   label: "Cancelled" },
};

export default function Dashboard() {
  const { t } = useLang();
  const { user, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!isAuthenticated) {
      setLocation("/login?redirect=/dashboard");
    }
  }, [isAuthenticated, setLocation]);

  const { data: bookings = [], isLoading } = useListBookings();
  const cancelBooking = useCancelBooking();

  const handleCancel = (id: string) => {
    cancelBooking.mutate({ id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListBookingsQueryKey() });
        toast({ title: "Booking cancelled", description: "Your booking has been cancelled." });
      },
      onError: () => toast({ title: "Cancel failed", description: "Please try again.", variant: "destructive" }),
    });
  };

  const stats = {
    total:     bookings.length,
    confirmed: bookings.filter(b=>b.status==="confirmed").length,
    completed: bookings.filter(b=>b.status==="completed").length,
    cancelled: bookings.filter(b=>b.status==="cancelled").length,
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white">
      {/* Page header */}
      <div className="border-b border-white/5 bg-black/40 backdrop-blur-md sticky top-14 z-40 px-6 py-10">
        <div className="max-w-5xl mx-auto">
          <p className="text-primary text-[10px] font-black uppercase tracking-[0.4em] mb-3">User Experience</p>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <h1 className="text-5xl font-black tracking-tighter flex items-center gap-4">
                {t("dashboard")}
                <div className="h-2 w-2 rounded-full bg-primary animate-pulse shadow-[0_0_10px_rgba(var(--primary),0.5)]"/>
              </h1>
              <p className="text-muted-foreground text-sm mt-3 font-medium">
                {t("welcomeBack")}, <span className="text-white font-bold">{user?.name || "Premium Member"}</span>
              </p>
            </div>
            <Link href="/stations">
              <Button className="rounded-sm h-12 px-8 font-bold uppercase tracking-widest shadow-xl shadow-primary/20 group">
                <Zap className="h-4 w-4 mr-2 group-hover:scale-110 transition-transform"/> {t("bookSlot")}
              </Button>
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-12 space-y-12">
        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label:"Total Sessions", value: stats.total,     icon: Calendar,      color:"text-primary",     bg:"bg-primary/10" },
            { label:"Confirmed",      value: stats.confirmed, icon: CheckCircle2,  color:"text-green-400",   bg:"bg-green-500/10" },
            { label:"Completed",      value: stats.completed, icon: Battery,       color:"text-blue-400",    bg:"bg-blue-500/10" },
            { label:"Cancelled",      value: stats.cancelled, icon: XCircle,       color:"text-red-400",     bg:"bg-red-500/10" },
          ].map((stat, i) => {
            const Icon = stat.icon;
            return (
              <div key={i} className="bg-card/30 border border-white/5 p-6 rounded-sm hover:border-white/10 transition-colors group">
                <div className={`inline-flex p-2.5 rounded-sm ${stat.bg} mb-4 group-hover:scale-110 transition-transform`}>
                  <Icon className={`h-5 w-5 ${stat.color}`}/>
                </div>
                <p className="text-3xl font-black tracking-tight">{isLoading ? "—" : stat.value}</p>
                <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mt-1">{stat.label}</p>
              </div>
            );
          })}
        </div>

        {/* Bookings Section */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-black tracking-tight flex items-center gap-3">
              <Clock className="h-6 w-6 text-primary"/>
              {t("yourBookings")}
            </h2>
            <div className="flex gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-white/20"/>
              <span className="h-1.5 w-1.5 rounded-full bg-white/20"/>
              <span className="h-1.5 w-1.5 rounded-full bg-white/20"/>
            </div>
          </div>

          {isLoading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_,i)=><Skeleton key={i} className="h-32 rounded-sm bg-white/5"/>)}
            </div>
          ) : bookings.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 bg-card/20 border border-white/5 rounded-sm text-center px-6">
              <div className="bg-white/5 p-6 rounded-full mb-6">
                <Battery className="h-12 w-12 text-muted-foreground opacity-20"/>
              </div>
              <h3 className="text-xl font-bold mb-2">{t("noBookings")}</h3>
              <p className="text-muted-foreground text-sm max-w-xs mb-8">Ready to power up? Find a station near you and reserve your spot instantly.</p>
              <Link href="/map">
                <Button variant="outline" className="border-white/10 bg-white/5 hover:bg-white/10 rounded-sm h-12 px-8">
                  {t("findStations")} <ArrowRight className="ml-2 h-4 w-4"/>
                </Button>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {bookings.map((booking) => {
                const sc = statusConfig[booking.status] ?? statusConfig.pending;
                const StatusIcon = sc.icon;
                const canCancel = booking.status==="confirmed"||booking.status==="pending";
                return (
                  <div key={booking.id} className="group bg-card/20 border border-white/5 rounded-sm p-6 flex flex-col sm:flex-row sm:items-center gap-6 hover:border-primary/30 transition-all">
                    <div className={`flex-shrink-0 p-4 rounded-sm ${sc.bg} group-hover:scale-105 transition-transform`}>
                      <StatusIcon className={`h-8 w-8 ${sc.color}`}/>
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                          <div className="flex items-center gap-3 mb-1">
                            <p className="font-black text-xl tracking-tight truncate">{booking.stationName}</p>
                            <span className={`inline-flex items-center px-2 py-0.5 rounded-sm text-[9px] font-black uppercase tracking-tighter ${sc.bg} ${sc.color}`}>
                              {sc.label}
                            </span>
                          </div>
                          
                          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] font-bold text-muted-foreground uppercase tracking-widest">
                            <span className="flex items-center gap-1.5">
                              <Calendar className="h-3.5 w-3.5 text-primary/60"/>
                              {new Date(booking.scheduledTime).toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"})}
                            </span>
                            <span className="flex items-center gap-1.5">
                              <Clock className="h-3.5 w-3.5 text-primary/60"/>
                              {new Date(booking.scheduledTime).toLocaleTimeString("en-IN",{hour:"2-digit",minute:"2-digit"})} - {new Date(new Date(booking.scheduledTime).getTime() + booking.duration * 60000).toLocaleTimeString("en-IN",{hour:"2-digit",minute:"2-digit"})}
                            </span>
                            <span className="flex items-center gap-1.5">
                              <Battery className="h-3.5 w-3.5 text-primary/60"/>
                              {booking.chargerType} · {booking.duration / 60}h
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between md:flex-col md:items-end gap-2">
                          <div className="flex items-center gap-2">
                            <span className="text-2xl font-black">₹{booking.totalCost}</span>
                            <span className="text-[10px] text-muted-foreground font-bold">TOTAL</span>
                          </div>
                          
                          {canCancel && (
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              disabled={cancelBooking.isPending} 
                              onClick={()=>handleCancel(String(booking.id))}
                              className="text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-sm h-8 px-3 text-[10px] font-black uppercase tracking-widest border border-red-500/10"
                            >
                              {cancelBooking.isPending ? <Loader2 className="h-3 w-3 animate-spin mr-1.5"/> : <XCircle className="h-3 w-3 mr-1.5"/>}
                              {t("cancelBooking")}
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Quick Actions / Promotion */}
        <div className="bg-primary/5 border border-primary/20 rounded-sm p-8 relative overflow-hidden group">
          <Zap className="absolute -right-8 -bottom-8 h-48 w-48 text-primary/5 group-hover:text-primary/10 transition-colors rotate-12"/>
          <div className="relative z-10 max-w-md">
            <h3 className="text-2xl font-black mb-3">Power Up Your Experience</h3>
            <p className="text-sm text-muted-foreground mb-6 font-medium leading-relaxed">
              Earn credits with every charging session and unlock exclusive discounts at premium Bharat Charge stations across India.
            </p>
            <div className="flex gap-4">
              <Button className="rounded-sm font-bold text-xs uppercase tracking-widest h-11 px-6">
                View Rewards
              </Button>
              <Button variant="outline" className="border-white/10 bg-white/5 hover:bg-white/10 rounded-sm font-bold text-xs uppercase tracking-widest h-11 px-6">
                Membership Info
              </Button>
            </div>
          </div>
        </div>
      </div>
      
      {/* Footer */}
      <footer className="border-t border-white/5 py-12 opacity-40 text-center">
        <p className="text-[9px] uppercase tracking-[0.6em] font-black">Bharat Charge Finder • Electrifying India Since 2024</p>
      </footer>
    </div>
  );
}
