import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { Zap, TrendingUp, Battery, Star, Building2, PlusCircle, Loader2, LayoutDashboard } from "lucide-react";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetAdminAnalytics, useCreateStation, getListStationsQueryKey } from "@workspace/api-client-react";
import { useLang } from "@/contexts/LanguageContext";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

const CHART_COLORS = ["#22c55e", "#06b6d4", "#f59e0b", "#ef4444", "#8b5cf6"];

const stationSchema = z.object({
  name: z.string().min(3),
  address: z.string().min(5),
  city: z.string().min(2),
  lat: z.string().refine((v) => !isNaN(parseFloat(v))),
  lng: z.string().refine((v) => !isNaN(parseFloat(v))),
  pricePerUnit: z.string().refine((v) => !isNaN(parseFloat(v))),
  totalSlots: z.string().refine((v) => !isNaN(parseInt(v))),
  operatingHours: z.string().min(3),
});

type StationForm = z.infer<typeof stationSchema>;

export default function Admin() {
  const { t } = useLang();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: analytics, isLoading } = useGetAdminAnalytics();
  const createStation = useCreateStation();

  const form = useForm<StationForm>({
    resolver: zodResolver(stationSchema),
    defaultValues: {
      name: "", address: "", city: "", lat: "", lng: "",
      pricePerUnit: "8", totalSlots: "4", operatingHours: "24/7",
    },
  });

  const onSubmit = (data: StationForm) => {
    createStation.mutate(
      {
        data: {
          name: data.name,
          address: data.address,
          city: data.city,
          lat: parseFloat(data.lat),
          lng: parseFloat(data.lng),
          chargerTypes: ["AC", "DC"],
          totalSlots: parseInt(data.totalSlots),
          pricePerUnit: parseFloat(data.pricePerUnit),
          operatingHours: data.operatingHours,
        },
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListStationsQueryKey() });
          toast({ title: "Station added!", description: `${data.name} has been registered.` });
          form.reset();
        },
        onError: () => {
          toast({ title: "Failed to add station", description: "Please try again.", variant: "destructive" });
        },
      }
    );
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-900 via-green-950 to-slate-900 text-white px-4 py-8 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto flex items-center gap-3">
          <div className="bg-primary/20 p-2 rounded-xl">
            <LayoutDashboard className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-black">{t("analyticsTitle")}</h1>
            <p className="text-white/60 text-sm">Station management & platform overview</p>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* KPI Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: t("totalBookings"), value: analytics?.totalBookings, icon: TrendingUp, color: "text-primary", bg: "bg-primary/10", format: (v: number) => v?.toLocaleString() },
            { label: t("totalRevenue"), value: analytics?.totalRevenue, icon: Zap, color: "text-cyan-500", bg: "bg-cyan-500/10", format: (v: number) => `₹${(v / 100000).toFixed(1)}L` },
            { label: t("activeStations"), value: analytics?.activeStations, icon: Building2, color: "text-green-500", bg: "bg-green-500/10", format: (v: number) => v?.toLocaleString() },
            { label: t("avgRating"), value: analytics?.avgRating, icon: Star, color: "text-yellow-500", bg: "bg-yellow-500/10", format: (v: number) => v?.toFixed(1) + " ★" },
          ].map((kpi, i) => {
            const Icon = kpi.icon;
            return (
              <div key={i} className="bg-card border border-card-border rounded-2xl p-5" data-testid={`kpi-card-${i}`}>
                <div className={`inline-flex p-2 rounded-xl ${kpi.bg} mb-3`}>
                  <Icon className={`h-5 w-5 ${kpi.color}`} />
                </div>
                {isLoading ? (
                  <Skeleton className="h-8 w-20 mb-1" />
                ) : (
                  <p className="text-2xl font-black">{kpi.format(kpi.value as number)}</p>
                )}
                <p className="text-xs text-muted-foreground">{kpi.label}</p>
              </div>
            );
          })}
        </div>

        {/* Charts row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Bookings over time */}
          <div className="bg-card border border-card-border rounded-2xl p-5">
            <h2 className="font-bold text-base mb-4">Bookings Over Time</h2>
            {isLoading ? (
              <Skeleton className="h-56 rounded-xl" />
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <LineChart data={analytics?.bookingsByDay ?? []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
                  <YAxis tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
                  <Tooltip
                    contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }}
                  />
                  <Line type="monotone" dataKey="count" stroke="#22c55e" strokeWidth={2} dot={{ fill: "#22c55e", r: 4 }} name="Bookings" />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Charger type breakdown */}
          <div className="bg-card border border-card-border rounded-2xl p-5">
            <h2 className="font-bold text-base mb-4">Charger Type Breakdown</h2>
            {isLoading ? (
              <Skeleton className="h-56 rounded-xl" />
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie
                    data={analytics?.chargerTypeBreakdown ?? []}
                    dataKey="count"
                    nameKey="type"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    innerRadius={40}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    labelLine={false}
                  >
                    {(analytics?.chargerTypeBreakdown ?? []).map((_, i) => (
                      <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }}
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Popular Stations chart */}
        <div className="bg-card border border-card-border rounded-2xl p-5">
          <h2 className="font-bold text-base mb-4">Most Popular Stations</h2>
          {isLoading ? (
            <Skeleton className="h-48 rounded-xl" />
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={analytics?.popularStations ?? []} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
                <YAxis dataKey="stationName" type="category" width={140} tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
                <Tooltip
                  contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }}
                />
                <Bar dataKey="bookingCount" fill="#22c55e" radius={[0, 4, 4, 0]} name="Bookings" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Add Station Form */}
        <div className="bg-card border border-card-border rounded-2xl p-6">
          <h2 className="font-bold text-xl mb-1 flex items-center gap-2">
            <PlusCircle className="h-5 w-5 text-primary" />
            {t("addStation")}
          </h2>
          <p className="text-muted-foreground text-sm mb-6">Register a new EV charging station on the platform</p>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField control={form.control} name="name" render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("stationName")}</FormLabel>
                  <FormControl><Input data-testid="input-station-name" placeholder="Tata Power Station - Bandra" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="city" render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("city")}</FormLabel>
                  <FormControl><Input data-testid="input-station-city" placeholder="Mumbai" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="address" render={({ field }) => (
                <FormItem className="sm:col-span-2">
                  <FormLabel>{t("address")}</FormLabel>
                  <FormControl><Input data-testid="input-station-address" placeholder="BKC Road, Bandra Kurla Complex" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="lat" render={({ field }) => (
                <FormItem>
                  <FormLabel>Latitude</FormLabel>
                  <FormControl><Input data-testid="input-station-lat" placeholder="19.0760" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="lng" render={({ field }) => (
                <FormItem>
                  <FormLabel>Longitude</FormLabel>
                  <FormControl><Input data-testid="input-station-lng" placeholder="72.8777" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="pricePerUnit" render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("pricePerUnit")}</FormLabel>
                  <FormControl><Input data-testid="input-station-price" placeholder="8.50" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="totalSlots" render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("totalSlots")}</FormLabel>
                  <FormControl><Input data-testid="input-station-slots" placeholder="6" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="operatingHours" render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("operatingHours")}</FormLabel>
                  <FormControl><Input data-testid="input-station-hours" placeholder="6 AM – 10 PM" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <div className="sm:col-span-2">
                <Button type="submit" className="font-bold px-8" disabled={createStation.isPending} data-testid="button-add-station">
                  {createStation.isPending && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                  {t("addStation")}
                </Button>
              </div>
            </form>
          </Form>
        </div>
      </div>
    </div>
  );
}
