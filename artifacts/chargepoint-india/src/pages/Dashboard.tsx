import { Link } from "wouter";
import { Zap, Clock, CheckCircle2, XCircle, Loader2, Calendar, Battery } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useListBookings, useCancelBooking, getListBookingsQueryKey } from "@workspace/api-client-react";
import { useLang } from "@/contexts/LanguageContext";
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
  const { toast } = useToast();
  const queryClient = useQueryClient();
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
    <div className="min-h-screen bg-background">
      {/* Page header */}
      <div className="border-b border-border bg-card px-4 py-10 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto">
          <p className="text-xs font-bold tracking-[0.25em] uppercase text-muted-foreground mb-2">My Account</p>
          <div className="flex items-center gap-3">
            <div className="bg-primary/15 p-2 rounded-sm">
              <Zap className="h-6 w-6 text-primary"/>
            </div>
            <h1 className="text-3xl font-black">{t("dashboard")}</h1>
          </div>
          <p className="text-muted-foreground text-sm mt-1">{t("welcomeBack")}, Arjun</p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-border rounded-sm overflow-hidden shadow-sm">
          {[
            { label:"Total Bookings", value: stats.total,     icon: Calendar,      color:"text-primary",     bg:"bg-primary/10" },
            { label:"Confirmed",      value: stats.confirmed, icon: CheckCircle2,  color:"text-green-400",   bg:"bg-green-500/10" },
            { label:"Completed",      value: stats.completed, icon: Battery,       color:"text-blue-400",    bg:"bg-blue-500/10" },
            { label:"Cancelled",      value: stats.cancelled, icon: XCircle,       color:"text-red-400",     bg:"bg-red-500/10" },
          ].map((stat, i) => {
            const Icon = stat.icon;
            return (
              <div key={i} className="bg-card p-5" data-testid={`stat-card-${i}`}>
                <div className={`inline-flex p-2 rounded-sm ${stat.bg} mb-3`}>
                  <Icon className={`h-5 w-5 ${stat.color}`}/>
                </div>
                <p className="text-2xl font-black">{isLoading ? "—" : stat.value}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{stat.label}</p>
              </div>
            );
          })}
        </div>

        {/* Bookings list */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-black">{t("yourBookings")}</h2>
            <Link href="/stations">
              <Button size="sm" data-testid="button-find-station" className="rounded-sm">
                <Zap className="h-4 w-4 mr-1.5"/> {t("bookSlot")}
              </Button>
            </Link>
          </div>

          {isLoading ? (
            <div className="space-y-3">
              {[...Array(4)].map((_,i)=><Skeleton key={i} className="h-28 rounded-sm"/>)}
            </div>
          ) : bookings.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 bg-card border border-border rounded-sm text-center">
              <Battery className="h-12 w-12 text-muted-foreground mb-3 opacity-40"/>
              <h3 className="text-lg font-semibold mb-2">{t("noBookings")}</h3>
              <p className="text-muted-foreground text-sm mb-4">Find a nearby charging station and book your first slot</p>
              <Link href="/map"><Button data-testid="button-go-map" className="rounded-sm">{t("findStations")}</Button></Link>
            </div>
          ) : (
            <div className="space-y-3">
              {bookings.map((booking) => {
                const sc = statusConfig[booking.status] ?? statusConfig.pending;
                const StatusIcon = sc.icon;
                const canCancel = booking.status==="confirmed"||booking.status==="pending";
                return (
                  <div key={booking.id} className="bg-card border border-border rounded-sm p-5 flex flex-col sm:flex-row sm:items-center gap-4" data-testid={`booking-card-${booking.id}`}>
                    <div className={`flex-shrink-0 p-3 rounded-sm ${sc.bg}`}>
                      <StatusIcon className={`h-6 w-6 ${sc.color}`}/>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-bold text-base truncate">{booking.stationName}</p>
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Calendar className="h-3 w-3"/>
                              {new Date(booking.scheduledTime).toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"})}
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="h-3 w-3"/>
                              {new Date(booking.scheduledTime).toLocaleTimeString("en-IN",{hour:"2-digit",minute:"2-digit"})}
                            </span>
                            <span className="flex items-center gap-1">
                              <Battery className="h-3 w-3"/> {booking.chargerType} · {booking.duration}h
                            </span>
                          </div>
                        </div>
                        <span className={`flex-shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-sm text-xs font-semibold ${sc.bg} ${sc.color}`}>{sc.label}</span>
                      </div>
                      <div className="flex items-center justify-between mt-3">
                        <span className="font-black text-lg">₹{booking.totalCost}</span>
                        {canCancel && (
                          <Button variant="outline" size="sm" disabled={cancelBooking.isPending} onClick={()=>handleCancel(String(booking.id))} data-testid={`button-cancel-${booking.id}`} className="text-destructive hover:text-destructive border-destructive/30 hover:bg-destructive/5 rounded-sm">
                            {cancelBooking.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin"/> : null}
                            {t("cancelBooking")}
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
