import { Link } from "wouter";
import { Zap, Clock, CheckCircle2, XCircle, AlertCircle, Loader2, Calendar, Battery, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useListBookings, useCancelBooking, getListBookingsQueryKey } from "@workspace/api-client-react";
import { useLang } from "@/contexts/LanguageContext";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

const statusConfig: Record<string, { icon: React.ElementType; color: string; bg: string; label: string }> = {
  confirmed: { icon: CheckCircle2, color: "text-green-500", bg: "bg-green-500/10", label: "Confirmed" },
  completed: { icon: CheckCircle2, color: "text-blue-500", bg: "bg-blue-500/10", label: "Completed" },
  pending: { icon: Clock, color: "text-yellow-500", bg: "bg-yellow-500/10", label: "Pending" },
  cancelled: { icon: XCircle, color: "text-red-500", bg: "bg-red-500/10", label: "Cancelled" },
};

export default function Dashboard() {
  const { t } = useLang();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: bookings = [], isLoading } = useListBookings();
  const cancelBooking = useCancelBooking();

  const handleCancel = (id: string) => {
    cancelBooking.mutate(
      { id },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListBookingsQueryKey() });
          toast({ title: "Booking cancelled", description: "Your booking has been cancelled." });
        },
        onError: () => {
          toast({ title: "Cancel failed", description: "Please try again.", variant: "destructive" });
        },
      }
    );
  };

  const stats = {
    total: bookings.length,
    confirmed: bookings.filter((b) => b.status === "confirmed").length,
    completed: bookings.filter((b) => b.status === "completed").length,
    cancelled: bookings.filter((b) => b.status === "cancelled").length,
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-900 via-green-950 to-slate-900 text-white px-4 py-8 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-center gap-3 mb-2">
            <div className="bg-primary/20 p-2 rounded-xl">
              <Zap className="h-6 w-6 text-primary" />
            </div>
            <h1 className="text-2xl font-black">{t("dashboard")}</h1>
          </div>
          <p className="text-white/60 text-sm">{t("welcomeBack")}, Arjun</p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "Total Bookings", value: stats.total, icon: Calendar, color: "text-primary", bg: "bg-primary/10" },
            { label: "Confirmed", value: stats.confirmed, icon: CheckCircle2, color: "text-green-500", bg: "bg-green-500/10" },
            { label: "Completed", value: stats.completed, icon: Battery, color: "text-blue-500", bg: "bg-blue-500/10" },
            { label: "Cancelled", value: stats.cancelled, icon: XCircle, color: "text-red-500", bg: "bg-red-500/10" },
          ].map((stat, i) => {
            const Icon = stat.icon;
            return (
              <div key={i} className="bg-card border border-card-border rounded-2xl p-4" data-testid={`stat-card-${i}`}>
                <div className={`inline-flex p-2 rounded-xl ${stat.bg} mb-3`}>
                  <Icon className={`h-5 w-5 ${stat.color}`} />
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
              <Button size="sm" data-testid="button-find-station">
                <Zap className="h-4 w-4 mr-1.5" />
                {t("bookSlot")}
              </Button>
            </Link>
          </div>

          {isLoading ? (
            <div className="space-y-3">
              {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-28 rounded-2xl" />)}
            </div>
          ) : bookings.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 bg-card border border-card-border rounded-2xl text-center">
              <Battery className="h-12 w-12 text-muted-foreground mb-3 opacity-40" />
              <h3 className="text-lg font-semibold mb-2">{t("noBookings")}</h3>
              <p className="text-muted-foreground text-sm mb-4">Find a nearby charging station and book your first slot</p>
              <Link href="/map">
                <Button data-testid="button-go-map">{t("findStations")}</Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {bookings.map((booking) => {
                const sc = statusConfig[booking.status] ?? statusConfig.pending;
                const StatusIcon = sc.icon;
                const canCancel = booking.status === "confirmed" || booking.status === "pending";
                return (
                  <div
                    key={booking.id}
                    className="bg-card border border-card-border rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center gap-4"
                    data-testid={`booking-card-${booking.id}`}
                  >
                    {/* Status icon */}
                    <div className={`flex-shrink-0 p-3 rounded-xl ${sc.bg}`}>
                      <StatusIcon className={`h-6 w-6 ${sc.color}`} />
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-bold text-base truncate">{booking.stationName}</p>
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              {new Date(booking.scheduledTime).toLocaleDateString("en-IN", {
                                day: "numeric", month: "short", year: "numeric",
                              })}
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {new Date(booking.scheduledTime).toLocaleTimeString("en-IN", {
                                hour: "2-digit", minute: "2-digit",
                              })}
                            </span>
                            <span className="flex items-center gap-1">
                              <Battery className="h-3 w-3" />
                              {booking.chargerType} · {booking.duration}h
                            </span>
                          </div>
                        </div>
                        <span className={`flex-shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold ${sc.bg} ${sc.color}`}>
                          {sc.label}
                        </span>
                      </div>
                      <div className="flex items-center justify-between mt-3">
                        <span className="font-black text-lg">₹{booking.totalCost}</span>
                        {canCancel && (
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={cancelBooking.isPending}
                            onClick={() => handleCancel(String(booking.id))}
                            data-testid={`button-cancel-${booking.id}`}
                            className="text-destructive hover:text-destructive border-destructive/30 hover:bg-destructive/5"
                          >
                            {cancelBooking.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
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
