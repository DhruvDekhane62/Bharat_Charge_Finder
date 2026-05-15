import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { Zap, Users, Calendar, IndianRupee, MapPin, Activity, Settings, ExternalLink, Plus, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLang } from "@/contexts/LanguageContext";
import { useAuth } from "@/contexts/AuthContext";
import { useListStations, useListBookings, useCreateStation, getListStationsQueryKey } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

export default function AdminDashboard() {
  const { t } = useLang();
  const { user, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      setLocation("/login?redirect=/admin");
    } else if (user?.role !== "admin") {
      setLocation("/dashboard");
    }
  }, [isAuthenticated, user, setLocation]);

  const { data: stations = [], isLoading: loadingStations } = useListStations();
  const { data: bookings = [], isLoading: loadingBookings } = useListBookings();
  const createStation = useCreateStation();

  const totalSlots = stations.reduce((acc, s) => acc + s.totalSlots, 0);
  const totalRevenue = bookings.filter(b => b.status === "completed").reduce((acc, b) => acc + b.totalCost, 0);

  const stats = [
    { label: "Total Stations", value: stations.length, icon: MapPin, color: "text-blue-500", bg: "bg-blue-500/10" },
    { label: "Active Slots", value: totalSlots, icon: Zap, color: "text-yellow-500", bg: "bg-yellow-500/10" },
    { label: "Total Bookings", value: bookings.length, icon: Calendar, color: "text-green-500", bg: "bg-green-500/10" },
    { label: "Revenue", value: `₹${totalRevenue.toLocaleString()}`, icon: IndianRupee, color: "text-purple-500", bg: "bg-purple-500/10" },
  ];

  const handleAddStation = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      name: formData.get("name") as string,
      address: formData.get("address") as string,
      city: formData.get("city") as string,
      latitude: parseFloat(formData.get("latitude") as string),
      longitude: parseFloat(formData.get("longitude") as string),
      totalSlots: parseInt(formData.get("totalSlots") as string),
      pricePerUnit: parseFloat(formData.get("pricePerUnit") as string),
    };

    createStation.mutate({ data }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListStationsQueryKey() });
        setIsAddDialogOpen(false);
        toast({ title: "Station added", description: "The new charging station has been successfully added." });
      },
      onError: (err: any) => {
        toast({ 
          title: "Failed to add station", 
          description: err.message || "Something went wrong.", 
          variant: "destructive" 
        });
      }
    });
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white">
      {/* Header */}
      <header className="border-b border-white/5 bg-black/40 backdrop-blur-md sticky top-14 z-40">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <p className="text-primary text-xs font-bold uppercase tracking-[0.3em] mb-2">Management Console</p>
              <h1 className="text-4xl font-black tracking-tight flex items-center gap-3">
                Admin <span className="text-primary">Dashboard</span>
                <span className="bg-primary/20 text-primary text-[10px] px-2 py-0.5 rounded-full border border-primary/20">LIVE</span>
              </h1>
              <p className="text-muted-foreground text-sm mt-2">
                {t("welcomeBack")}, <span className="text-white font-bold">{user?.role === 'admin' ? `Admin ${user?.name}` : user?.name}</span>
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Button variant="outline" className="border-white/10 bg-white/5 hover:bg-white/10 rounded-sm">
                <Settings className="h-4 w-4 mr-2"/> System Logs
              </Button>
              
              <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="rounded-sm shadow-lg shadow-primary/20">
                    <Plus className="h-4 w-4 mr-2"/> Add New Station
                  </Button>
                </DialogTrigger>
                <DialogContent className="bg-[#0a0a0a] border-white/5 text-white max-w-lg">
                  <DialogHeader>
                    <DialogTitle className="text-2xl font-black">Add New Station</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleAddStation} className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label htmlFor="name" className="text-xs uppercase tracking-widest font-bold text-muted-foreground">Station Name</Label>
                      <Input id="name" name="name" required className="bg-white/5 border-white/10 focus:border-primary/50 rounded-sm" placeholder="e.g. ChargePoint Premium - MG Road"/>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="city" className="text-xs uppercase tracking-widest font-bold text-muted-foreground">City</Label>
                        <Input id="city" name="city" required className="bg-white/5 border-white/10 focus:border-primary/50 rounded-sm" placeholder="Bengaluru"/>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="totalSlots" className="text-xs uppercase tracking-widest font-bold text-muted-foreground">Slots</Label>
                        <Input id="totalSlots" name="totalSlots" type="number" required className="bg-white/5 border-white/10 focus:border-primary/50 rounded-sm" placeholder="10"/>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="address" className="text-xs uppercase tracking-widest font-bold text-muted-foreground">Address</Label>
                      <Input id="address" name="address" required className="bg-white/5 border-white/10 focus:border-primary/50 rounded-sm" placeholder="Full street address..."/>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="latitude" className="text-xs uppercase tracking-widest font-bold text-muted-foreground">Latitude</Label>
                        <Input id="latitude" name="latitude" type="number" step="any" required className="bg-white/5 border-white/10 focus:border-primary/50 rounded-sm" placeholder="12.9716"/>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="longitude" className="text-xs uppercase tracking-widest font-bold text-muted-foreground">Longitude</Label>
                        <Input id="longitude" name="longitude" type="number" step="any" required className="bg-white/5 border-white/10 focus:border-primary/50 rounded-sm" placeholder="77.5946"/>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="pricePerUnit" className="text-xs uppercase tracking-widest font-bold text-muted-foreground">Price per Unit (₹)</Label>
                      <Input id="pricePerUnit" name="pricePerUnit" type="number" step="0.1" required className="bg-white/5 border-white/10 focus:border-primary/50 rounded-sm" placeholder="15.5"/>
                    </div>
                    <DialogFooter className="pt-4">
                      <Button type="submit" disabled={createStation.isPending} className="w-full font-bold uppercase tracking-[0.2em] h-12 shadow-xl shadow-primary/20">
                        {createStation.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <Zap className="mr-2 h-4 w-4"/>}
                        Initialize Station
                      </Button>
                    </DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-10 space-y-10">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, i) => (
            <div key={i} className="bg-card/30 border border-white/5 p-6 rounded-sm hover:border-primary/30 transition-all group">
              <div className="flex items-center justify-between mb-4">
                <div className={`p-2 rounded-sm ${stat.bg}`}>
                  <stat.icon className={`h-5 w-5 ${stat.color}`}/>
                </div>
                <Activity className="h-4 w-4 text-white/10 group-hover:text-primary/30 transition-colors"/>
              </div>
              <p className="text-3xl font-black tracking-tight">{loadingStations || loadingBookings ? "..." : stat.value}</p>
              <p className="text-xs text-muted-foreground uppercase tracking-wider font-bold mt-1">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Tables Section */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-10">
          {/* Stations List */}
          <div className="xl:col-span-2 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-black flex items-center gap-2">
                <MapPin className="h-5 w-5 text-primary"/>
                Active Stations
              </h2>
              <Button variant="link" className="text-primary text-xs p-0">View All</Button>
            </div>

            <div className="bg-card/20 border border-white/5 rounded-sm overflow-hidden overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/5 bg-white/[0.02]">
                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-muted-foreground">Station Name</th>
                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-muted-foreground">City</th>
                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-muted-foreground">Slots</th>
                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-muted-foreground">Pricing</th>
                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-muted-foreground text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {loadingStations ? (
                    [...Array(5)].map((_, i) => (
                      <tr key={i}>
                        <td className="px-6 py-4"><Skeleton className="h-4 w-32 bg-white/5"/></td>
                        <td className="px-6 py-4"><Skeleton className="h-4 w-20 bg-white/5"/></td>
                        <td className="px-6 py-4"><Skeleton className="h-4 w-10 bg-white/5"/></td>
                        <td className="px-6 py-4"><Skeleton className="h-4 w-15 bg-white/5"/></td>
                        <td className="px-6 py-4 text-right"><Skeleton className="h-8 w-16 ml-auto bg-white/5"/></td>
                      </tr>
                    ))
                  ) : (
                    stations.slice(0, 8).map((station) => (
                      <tr key={station.id} className="hover:bg-white/[0.02] transition-colors group">
                        <td className="px-6 py-4">
                          <p className="font-bold text-sm">{station.name}</p>
                          <p className="text-[10px] text-muted-foreground truncate max-w-[200px]">{station.address}</p>
                        </td>
                        <td className="px-6 py-4 text-sm text-white/80">{station.city}</td>
                        <td className="px-6 py-4">
                          <span className="text-xs font-mono bg-primary/10 text-primary px-2 py-0.5 rounded-sm border border-primary/20">
                            {station.totalSlots}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm font-bold">₹{station.pricePerUnit}</td>
                        <td className="px-6 py-4 text-right">
                          <Button variant="ghost" size="sm" className="h-8 px-2 text-white/40 hover:text-white hover:bg-white/5">
                            <ExternalLink className="h-3.5 w-3.5"/>
                          </Button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="space-y-6">
            <h2 className="text-xl font-black flex items-center gap-2">
              <Activity className="h-5 w-5 text-primary"/>
              Recent Bookings
            </h2>
            
            <div className="space-y-3">
              {loadingBookings ? (
                [...Array(5)].map((_, i) => <Skeleton key={i} className="h-20 w-full bg-white/5 rounded-sm"/>)
              ) : (
                bookings.slice(0, 5).map((booking) => (
                  <div key={booking.id} className="p-4 bg-card/20 border border-white/5 rounded-sm flex items-start gap-3 hover:border-primary/20 transition-colors">
                    <div className="bg-primary/10 p-2 rounded-sm mt-1">
                      <Zap className="h-4 w-4 text-primary"/>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <p className="text-sm font-bold truncate">{booking.stationName}</p>
                        <span className="text-[10px] font-black text-primary">₹{booking.totalCost}</span>
                      </div>
                      <p className="text-[10px] text-muted-foreground">User ID: {booking.userId}</p>
                      <div className="flex items-center justify-between mt-2">
                        <span className="text-[10px] bg-white/5 px-2 py-0.5 rounded-sm text-white/60">
                          {new Date(booking.scheduledTime).toLocaleDateString()}
                        </span>
                        <span className={`text-[9px] font-bold uppercase tracking-tighter px-1.5 py-0.5 rounded-sm ${
                          booking.status === "confirmed" ? "bg-green-500/10 text-green-400" : 
                          booking.status === "cancelled" ? "bg-red-500/10 text-red-400" : "bg-blue-500/10 text-blue-400"
                        }`}>
                          {booking.status}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
            
            <Button variant="outline" className="w-full border-white/5 bg-white/5 hover:bg-white/10 text-xs font-bold uppercase tracking-widest h-12">
              All Transactions
            </Button>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/5 py-10 opacity-30 text-center">
        <p className="text-[10px] uppercase tracking-[0.5em] font-black">Bharat Charge Finder • Internal Admin Panel</p>
      </footer>
    </div>
  );
}
