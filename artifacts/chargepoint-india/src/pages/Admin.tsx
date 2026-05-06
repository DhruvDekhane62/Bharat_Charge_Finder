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

const CHART_COLORS = ["#ef4444", "#06b6d4", "#f59e0b", "#8b5cf6", "#22c55e"];

const stationSchema = z.object({
  name: z.string().min(3),
  address: z.string().min(5),
  city: z.string().min(2),
  lat: z.string().refine(v=>!isNaN(parseFloat(v))),
  lng: z.string().refine(v=>!isNaN(parseFloat(v))),
  pricePerUnit: z.string().refine(v=>!isNaN(parseFloat(v))),
  totalSlots: z.string().refine(v=>!isNaN(parseInt(v))),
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
    defaultValues: { name:"", address:"", city:"", lat:"", lng:"", pricePerUnit:"8", totalSlots:"4", operatingHours:"24/7" },
  });

  const onSubmit = (data: StationForm) => {
    createStation.mutate({ data: {
      name: data.name, address: data.address, city: data.city,
      lat: parseFloat(data.lat), lng: parseFloat(data.lng),
      chargerTypes: ["AC","DC"], totalSlots: parseInt(data.totalSlots),
      pricePerUnit: parseFloat(data.pricePerUnit), operatingHours: data.operatingHours,
    }}, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListStationsQueryKey() });
        toast({ title:"Station added!", description:`${data.name} has been registered.` });
        form.reset();
      },
      onError: () => toast({ title:"Failed to add station", description:"Please try again.", variant:"destructive" }),
    });
  };

  const tooltipStyle = { background:"hsl(var(--card))", border:"1px solid hsl(var(--border))", borderRadius:6, fontSize:12, color:"hsl(var(--foreground))" };

  return (
    <div className="min-h-screen bg-background">
      {/* Page header */}
      <div className="border-b border-border bg-card px-4 py-10 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <p className="text-xs font-bold tracking-[0.25em] uppercase text-muted-foreground mb-2">Control Panel</p>
          <div className="flex items-center gap-3">
            <div className="bg-primary/15 p-2 rounded-sm">
              <LayoutDashboard className="h-6 w-6 text-primary"/>
            </div>
            <div>
              <h1 className="text-3xl font-black">{t("analyticsTitle")}</h1>
              <p className="text-muted-foreground text-sm">Station management & platform overview</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* KPI Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-border rounded-sm overflow-hidden shadow-sm">
          {[
            { label:t("totalBookings"), value:analytics?.totalBookings, icon:TrendingUp, color:"text-primary",    bg:"bg-primary/10",   fmt:(v:number)=>v?.toLocaleString() },
            { label:t("totalRevenue"),  value:analytics?.totalRevenue,  icon:Zap,        color:"text-cyan-400",  bg:"bg-cyan-500/10",  fmt:(v:number)=>`₹${(v/100000).toFixed(1)}L` },
            { label:t("activeStations"),value:analytics?.activeStations,icon:Building2,  color:"text-green-400", bg:"bg-green-500/10", fmt:(v:number)=>v?.toLocaleString() },
            { label:t("avgRating"),     value:analytics?.avgRating,     icon:Star,       color:"text-yellow-400",bg:"bg-yellow-500/10",fmt:(v:number)=>v?.toFixed(1)+" ★" },
          ].map((kpi, i) => {
            const Icon = kpi.icon;
            return (
              <div key={i} className="bg-card p-5" data-testid={`kpi-card-${i}`}>
                <div className={`inline-flex p-2 rounded-sm ${kpi.bg} mb-3`}>
                  <Icon className={`h-5 w-5 ${kpi.color}`}/>
                </div>
                {isLoading ? <Skeleton className="h-8 w-20 mb-1"/> : <p className="text-2xl font-black">{kpi.fmt(kpi.value as number)}</p>}
                <p className="text-xs text-muted-foreground">{kpi.label}</p>
              </div>
            );
          })}
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-card border border-border rounded-sm p-5">
            <h2 className="font-bold text-base mb-4">Bookings Over Time</h2>
            {isLoading ? <Skeleton className="h-56 rounded-sm"/> : (
              <ResponsiveContainer width="100%" height={220}>
                <LineChart data={analytics?.bookingsByDay??[]}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))"/>
                  <XAxis dataKey="date" tick={{fontSize:11,fill:"hsl(var(--muted-foreground))"}}/>
                  <YAxis tick={{fontSize:11,fill:"hsl(var(--muted-foreground))"}}/>
                  <Tooltip contentStyle={tooltipStyle}/>
                  <Line type="monotone" dataKey="count" stroke="#ef4444" strokeWidth={2} dot={{fill:"#ef4444",r:4}} name="Bookings"/>
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
          <div className="bg-card border border-border rounded-sm p-5">
            <h2 className="font-bold text-base mb-4">Charger Type Breakdown</h2>
            {isLoading ? <Skeleton className="h-56 rounded-sm"/> : (
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={analytics?.chargerTypeBreakdown??[]} dataKey="count" nameKey="type" cx="50%" cy="50%" outerRadius={80} innerRadius={40}
                    label={({name,percent})=>`${name} ${(percent*100).toFixed(0)}%`} labelLine={false}>
                    {(analytics?.chargerTypeBreakdown??[]).map((_,i)=><Cell key={i} fill={CHART_COLORS[i%CHART_COLORS.length]}/>)}
                  </Pie>
                  <Tooltip contentStyle={tooltipStyle}/><Legend/>
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="bg-card border border-border rounded-sm p-5">
          <h2 className="font-bold text-base mb-4">Most Popular Stations</h2>
          {isLoading ? <Skeleton className="h-48 rounded-sm"/> : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={analytics?.popularStations??[]} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" horizontal={false}/>
                <XAxis type="number" tick={{fontSize:11,fill:"hsl(var(--muted-foreground))"}}/>
                <YAxis dataKey="stationName" type="category" width={140} tick={{fontSize:11,fill:"hsl(var(--muted-foreground))"}}/>
                <Tooltip contentStyle={tooltipStyle}/>
                <Bar dataKey="bookingCount" fill="#ef4444" radius={[0,4,4,0]} name="Bookings"/>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Add Station Form */}
        <div className="bg-card border border-border rounded-sm p-6">
          <h2 className="font-bold text-xl mb-1 flex items-center gap-2">
            <PlusCircle className="h-5 w-5 text-primary"/> {t("addStation")}
          </h2>
          <p className="text-muted-foreground text-sm mb-6">Register a new EV charging station on the platform</p>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { name:"name" as const,         label:t("stationName"),    placeholder:"Tata Power Station - Bandra",  testid:"input-station-name",    span:false },
                { name:"city" as const,         label:t("city"),           placeholder:"Mumbai",                       testid:"input-station-city",    span:false },
                { name:"address" as const,      label:t("address"),        placeholder:"BKC Road, Bandra Kurla Complex",testid:"input-station-address", span:true  },
                { name:"lat" as const,          label:"Latitude",          placeholder:"19.0760",                      testid:"input-station-lat",     span:false },
                { name:"lng" as const,          label:"Longitude",         placeholder:"72.8777",                      testid:"input-station-lng",     span:false },
                { name:"pricePerUnit" as const, label:t("pricePerUnit"),   placeholder:"8.50",                        testid:"input-station-price",   span:false },
                { name:"totalSlots" as const,   label:t("totalSlots"),     placeholder:"6",                            testid:"input-station-slots",   span:false },
                { name:"operatingHours" as const,label:t("operatingHours"),placeholder:"6 AM – 10 PM",                testid:"input-station-hours",   span:false },
              ].map(f=>(
                <FormField key={f.name} control={form.control} name={f.name} render={({field})=>(
                  <FormItem className={f.span?"sm:col-span-2":""}>
                    <FormLabel>{f.label}</FormLabel>
                    <FormControl><Input data-testid={f.testid} placeholder={f.placeholder} {...field}/></FormControl>
                    <FormMessage/>
                  </FormItem>
                )}/>
              ))}
              <div className="sm:col-span-2">
                <Button type="submit" className="font-bold px-8 rounded-sm" disabled={createStation.isPending} data-testid="button-add-station">
                  {createStation.isPending && <Loader2 className="h-4 w-4 animate-spin mr-2"/>}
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
