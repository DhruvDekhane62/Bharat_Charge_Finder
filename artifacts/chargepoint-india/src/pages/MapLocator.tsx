import { useState, useEffect, useRef } from "react";
import { Link } from "wouter";
import { MapPin, Zap, Star, Search, Navigation, Locate, Filter, X, ChevronRight, Info, AlertCircle, TrendingUp, Compass, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useListStations } from "@workspace/api-client-react";
import { useLang } from "@/contexts/LanguageContext";
import { useAuth } from "@/contexts/AuthContext";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "@/hooks/use-toast";

/* ---------- types ---------- */
declare global {
  interface Window {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    L: any;
  }
}

const defaultCenter: [number, number] = [20.5937, 78.9629]; // Center of India

const statusConfig: Record<string, { color: string; hex: string; label: string }> = {
  active:      { color: "bg-green-500",  hex: "#22c55e", label: "Available" },
  maintenance: { color: "bg-yellow-500", hex: "#eab308", label: "Maintenance" },
  inactive:    { color: "bg-gray-500",   hex: "#6b7280", label: "Offline" },
};

/* ---------- helpers ---------- */
function loadLeaflet(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (window.L && (window.L as any).markerClusterGroup) { resolve(); return; }
    
    if (!document.getElementById("leaflet-css")) {
      const link = document.createElement("link");
      link.id = "leaflet-css";
      link.rel = "stylesheet";
      link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
      document.head.appendChild(link);
    }

    if (!document.getElementById("leaflet-js")) {
      const script = document.createElement("script");
      script.id = "leaflet-js";
      script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
      script.onload = () => {
        const clusterScript = document.createElement("script");
        clusterScript.src = "https://unpkg.com/leaflet.markercluster@1.4.1/dist/leaflet.markercluster.js";
        clusterScript.onload = () => resolve();
        document.head.appendChild(clusterScript);
        
        const clusterCss = document.createElement("link");
        clusterCss.rel = "stylesheet";
        clusterCss.href = "https://unpkg.com/leaflet.markercluster@1.4.1/dist/MarkerCluster.css";
        document.head.appendChild(clusterCss);

        const clusterDefaultCss = document.createElement("link");
        clusterDefaultCss.rel = "stylesheet";
        clusterDefaultCss.href = "https://unpkg.com/leaflet.markercluster@1.4.1/dist/MarkerCluster.Default.css";
        document.head.appendChild(clusterDefaultCss);
      };
      document.head.appendChild(script);
    } else {
      resolve();
    }
  });
}

export default function MapLocator() {
  const { t } = useLang();
  const { isAuthenticated, user } = useAuth();
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedId, setSelectedId]   = useState<string | null>(null);
  const [activeFilters, setActiveFilters] = useState<string[]>([]);
  const [routeStart, setRouteStart] = useState("");
  const [routeEnd, setRouteEnd] = useState("");
  const [isRouting, setIsRouting] = useState(false);
  const [routePath, setRoutePath] = useState<[number, number][] | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [center, setCenter] = useState<[number, number]>(defaultCenter);
  const [zoom, setZoom] = useState(5);

  const { data: stations = [], isLoading } = useListStations(undefined, {
    query: {
      refetchInterval: 5000, // Update every 5 seconds for real-time feel
      queryKey: ['/api/stations']
    },
  });

  const mapRef      = useRef<HTMLDivElement>(null);
  const leafletMap  = useRef<any>(null);
  const clusterGroup = useRef<any>(null);
  const routeLayerRef = useRef<any>(null);
  const markersRef  = useRef<Record<string, any>>({});

  const toggleFilter = (type: string) => {
    setActiveFilters(prev => 
      prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]
    );
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    
    try {
      const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}&countrycodes=in`);
      const data = await response.json();
      
      if (data && data.length > 0) {
        const { lat, lon } = data[0];
        setCenter([parseFloat(lat), parseFloat(lon)]);
        setZoom(13);
      } else {
        toast({ title: "Location not found", description: "Try searching for a city in India.", variant: "destructive" });
      }
    } catch (error) {
      console.error("Geocoding error:", error);
      toast({ title: "Search failed", description: "Could not connect to geocoding service.", variant: "destructive" });
    }
  };

  const handleLocateMe = () => {
    if (!navigator.geolocation) {
      toast({ title: "Error", description: "Geolocation is not supported by your browser.", variant: "destructive" });
      return;
    }
    
    toast({ title: "Locating...", description: "Fetching your current position." });
    
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setCenter([position.coords.latitude, position.coords.longitude]);
        setZoom(15);
        toast({ title: "Found you!", description: "Map updated to your location." });
      },
      (error) => {
        toast({ title: "Location error", description: "Could not get your position. Please check permissions.", variant: "destructive" });
      }
    );
  };

  const handlePlanRoute = () => {
    // Basic mock logic for demonstration
    toast({ title: "Routing feature", description: "Routing integration requires a directions API.", variant: "default" });
  };

  const clearRoute = () => {
    setIsRouting(false);
    setRoutePath(null);
    setRouteStart("");
    setRouteEnd("");
  };

  const filtered = stations.filter(s => {
    const matchesSearch = searchQuery === "" ||
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.city.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilters = activeFilters.length === 0 || 
                           activeFilters.some(f => (s.chargerTypes as string[]).includes(f));
    return matchesSearch && matchesFilters;
  });

  useEffect(() => {
    if (!mapRef.current) return;
    let cancelled = false;

    loadLeaflet().then(() => {
      if (cancelled || leafletMap.current) return;
      const map = window.L.map(mapRef.current!, { center: center, zoom: zoom, zoomControl: false });
      window.L.control.zoom({ position: "bottomright" }).addTo(map);
      
      // Premium Dark Map tiles
      window.L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", { 
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
        subdomains: "abcd", 
        maxZoom: 20 
      }).addTo(map);
      
      leafletMap.current = map;
      clusterGroup.current = window.L.markerClusterGroup({
        showCoverageOnHover: false,
        spiderfyOnMaxZoom: true,
      });
      map.addLayer(clusterGroup.current);
    });

    return () => { 
      cancelled = true; 
      if (leafletMap.current) { 
        leafletMap.current.remove(); 
        leafletMap.current = null;
      } 
    };
  }, []);

  useEffect(() => {
    if (leafletMap.current) {
        leafletMap.current.setView(center, zoom);
    }
  }, [center, zoom]);

  useEffect(() => {
    if (!leafletMap.current || !clusterGroup.current || !window.L) return;

    clusterGroup.current.clearLayers();
    
    filtered.forEach(station => {
      if (!station.lat || !station.lng) return;
      const sid = String(station.id);
      const sc = statusConfig[station.status] ?? statusConfig.active;

      const marker = window.L.marker([station.lat, station.lng], {
        icon: window.L.divIcon({
          className: "custom-marker-wrapper",
          html: `
            <div class="relative group">
              <div class="marker-pulse ${sid === selectedId ? '' : 'hidden'}"></div>
              <div class="custom-marker" style="background: ${sid === selectedId ? 'hsl(var(--primary))' : sc.hex};">
                <i class="lucide-zap text-white">⚡</i>
              </div>
            </div>
          `,
          iconSize: [40, 40], 
          iconAnchor: [20, 40],
        }),
      });

      marker.on("click", () => {
        setSelectedId(sid);
        if (!isSidebarOpen) setIsSidebarOpen(true);
      });
      
      clusterGroup.current.addLayer(marker);
      markersRef.current[sid] = marker;
    });
  }, [filtered, selectedId]);

  // Center map on selected station
  useEffect(() => {
    if (selectedId && leafletMap.current && stations.length > 0) {
      const station = stations.find(s => String(s.id) === selectedId);
      if (station && station.lat && station.lng) {
        leafletMap.current.setView([station.lat, station.lng], 14, { animate: true });
      }
    }
  }, [selectedId, stations]);

  const fitBounds = () => {
    if (!leafletMap.current || filtered.length === 0) return;
    const bounds = window.L.latLngBounds(filtered.map(s => [s.lat, s.lng]));
    leafletMap.current.fitBounds(bounds, { padding: [50, 50], maxZoom: 15 });
  };

  useEffect(() => {
    if (leafletMap.current && filtered.length > 0 && !selectedId) {
        fitBounds();
    }
  }, [filtered.length === 0]); // Only fit on initial load or when stations first appear

  const selected = stations.find(s => String(s.id) === selectedId);

  return (
    <div className="h-[calc(100vh-3.5rem)] flex bg-background relative overflow-hidden">
      {/* Sidebar Overlay for Mobile */}
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.div 
            initial={{ x: -400, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -400, opacity: 0 }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="absolute lg:relative z-40 w-full max-w-[400px] h-full glass-panel border-r border-white/5 flex flex-col shadow-2xl"
          >
            {/* Header */}
            <div className="p-6 border-b border-white/5 bg-white/2 backdrop-blur-md">
              <div className="flex items-center justify-between mb-6">
                <h1 className="text-xl font-black text-white tracking-tight flex items-center gap-2">
                  <Compass className="text-primary h-6 w-6" />
                  Locator
                </h1>
                <Button variant="ghost" size="icon" onClick={() => setIsSidebarOpen(false)} className="lg:hidden">
                  <X className="h-5 w-5" />
                </Button>
              </div>

              {/* Search & Routing Toggle */}
              <form onSubmit={handleSearch} className="flex gap-2 mb-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/30" />
                  <input 
                    placeholder="Search city or area..." 
                    className="pl-10 h-11 bg-white/5 border-white/10 rounded-xl text-white placeholder:text-white/20 w-full"
                    value={searchQuery}
                    onChange={(e: any) => setSearchQuery(e.target.value)}
                  />
                </div>
              </form>
              <div className="flex gap-2 mb-4">
                  <Button 
                    variant={isRouting ? "outline" : "default"} 
                    className="flex-1 rounded-xl h-10 text-xs font-bold"
                    onClick={() => setIsRouting(false)}
                  >
                    Explore
                  </Button>
                  <Button 
                    variant={isRouting ? "default" : "outline"} 
                    className="flex-1 rounded-xl h-10 text-xs font-bold"
                    onClick={() => setIsRouting(true)}
                  >
                    Route Planner
                  </Button>
              </div>
            </div>

            {/* Routing Inputs */}
            <AnimatePresence>
              {isRouting && (
                <motion.div 
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="px-6 py-4 bg-primary/5 border-b border-primary/10 overflow-hidden"
                >
                  <div className="space-y-3">
                    <div className="flex gap-2">
                      <div className="flex flex-col justify-between py-2 items-center">
                        <div className="w-2 h-2 rounded-full bg-primary ring-4 ring-primary/20"></div>
                        <div className="w-px h-full bg-white/10 my-1"></div>
                        <div className="w-2 h-2 rounded-full bg-emerald-400 ring-4 ring-emerald-400/20"></div>
                      </div>
                      <div className="flex-1 space-y-2">
                        <input 
                          placeholder="From (e.g. Delhi)"
                          value={routeStart}
                          onChange={(e) => setRouteStart(e.target.value)}
                          className="w-full bg-white/5 border border-white/10 rounded-lg py-2 px-3 text-xs text-white focus:outline-none focus:border-primary/50"
                        />
                        <input 
                          placeholder="To (e.g. Jaipur)"
                          value={routeEnd}
                          onChange={(e) => setRouteEnd(e.target.value)}
                          className="w-full bg-white/5 border border-white/10 rounded-lg py-2 px-3 text-xs text-white focus:outline-none focus:border-primary/50"
                        />
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" className="flex-1 rounded-lg font-bold" onClick={handlePlanRoute}>Apply Route</Button>
                      <Button size="sm" variant="ghost" className="rounded-lg" onClick={clearRoute}><X className="h-4 w-4" /></Button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Station List */}
            <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
              <div className="space-y-3">
                {isLoading ? (
                  [...Array(5)].map((_, i) => (
                    <div key={i} className="p-4 glass-panel rounded-2xl border-white/5">
                      <Skeleton className="h-4 w-3/4 mb-3 opacity-10" />
                      <Skeleton className="h-3 w-1/2 opacity-10" />
                    </div>
                  ))
                ) : filtered.length > 0 ? (
                  filtered.map((station, idx) => {
                    const sid = String(station.id);
                    const sc = statusConfig[station.status] ?? statusConfig.active;
                    const isSelected = selectedId === sid;

                    return (
                      <motion.div
                        key={station.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.05 }}
                        onClick={() => setSelectedId(sid)}
                        className={`p-4 rounded-2xl cursor-pointer transition-all duration-500 premium-border relative overflow-hidden group ${
                          isSelected 
                            ? "bg-primary/10 shadow-2xl shadow-primary/10 border-primary/30" 
                            : "bg-white/2 hover:bg-white/5 border-transparent"
                        }`}
                      >
                        <div className="flex justify-between items-start relative z-10">
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <div className={`w-1.5 h-1.5 rounded-full ${sc.color} ${station.status === 'active' ? 'animate-pulse' : ''}`} />
                              <h3 className={`font-bold text-sm leading-none tracking-tight transition-colors ${isSelected ? 'text-primary' : 'text-white'}`}>
                                {station.name}
                              </h3>
                            </div>
                            <p className="text-[10px] text-white/40 font-medium mb-3 flex items-center gap-1">
                              <MapPin className="h-2 w-2" />
                              {station.city}
                            </p>
                            
                            <div className="flex items-center gap-4">
                              <div className="flex items-center gap-1">
                                <Zap className="h-3 w-3 text-primary" />
                                <span className="text-[11px] font-black text-white">{station.availableSlots} Units</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                                <span className="text-[11px] font-black text-white">{station.rating}</span>
                              </div>
                              <div className="text-[11px] font-bold text-white/60">
                                ₹{station.pricePerUnit}/kWh
                              </div>
                            </div>
                          </div>
                          
                          <div className={`p-2 rounded-xl transition-all ${isSelected ? 'bg-primary text-black' : 'bg-white/5 text-white/40'}`}>
                            <Navigation className="h-4 w-4" />
                          </div>
                        </div>
                        {isSelected && (
                          <motion.div 
                            layoutId="selected-bg"
                            className="absolute inset-0 bg-gradient-to-r from-primary/5 to-transparent pointer-events-none"
                          />
                        )}
                      </motion.div>
                    );
                  })
                ) : (
                  <div className="flex flex-col items-center justify-center py-20 px-6 text-center">
                    <div className="bg-white/5 p-5 rounded-full mb-4 ring-1 ring-white/10">
                      <Search className="h-8 w-8 text-white/20" />
                    </div>
                    <h3 className="text-white font-bold mb-1">No stations found</h3>
                    <p className="text-xs text-white/40">Try adjusting your filters or searching for another city.</p>
                  </div>
                )}
              </div>
            </div>

            {/* Footer / Stats */}
            {!isLoading && filtered.length > 0 && (
              <div className="p-4 border-t border-white/5 bg-white/2 backdrop-blur-sm">
                <div className="flex items-center justify-between text-[10px] font-bold text-white/40 uppercase tracking-widest">
                  <span>Showing {filtered.length} Stations</span>
                  <div className="flex items-center gap-1 text-primary">
                    <div className="w-1 h-1 rounded-full bg-primary animate-pulse" />
                    Live Data
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Map View */}
      <div className="flex-1 relative">
        <div ref={mapRef} className="absolute inset-0 w-full h-full grayscale-[0.2] brightness-[0.8]" />
        
        {/* Floating Controls */}
        <div className="absolute top-6 left-6 flex flex-col gap-3 z-30">
          {!isSidebarOpen && (
            <Button 
              onClick={() => setIsSidebarOpen(true)}
              className="bg-black/80 hover:bg-black backdrop-blur-xl border border-white/10 text-white rounded-2xl shadow-2xl p-4 h-auto group"
            >
              <ChevronRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
            </Button>
          )}
          <Button 
            onClick={fitBounds}
            className="bg-black/80 hover:bg-black backdrop-blur-xl border border-white/10 text-white rounded-2xl shadow-2xl p-4 h-auto"
            title="Fit all stations"
          >
            <Locate className="h-5 w-5" />
          </Button>
          <Button 
            onClick={handleLocateMe}
            className="bg-black/80 hover:bg-black backdrop-blur-xl border border-white/10 text-white rounded-2xl shadow-2xl p-4 h-auto"
            title="My location"
          >
            <Navigation className="h-5 w-5" />
          </Button>
        </div>

        {/* Selected Station Card (Overlay) */}
        <AnimatePresence>
          {selected && (
            <motion.div 
              initial={{ y: 100, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 100, opacity: 0 }}
              className="absolute bottom-10 left-1/2 -translate-x-1/2 z-40 w-[90%] max-w-lg"
            >
              <div className="glass-panel premium-border p-6 rounded-[2.5rem] flex flex-col sm:flex-row gap-6 shadow-3xl overflow-hidden relative">
                <div className="absolute top-0 right-0 p-4">
                  <Button variant="ghost" size="icon" onClick={() => setSelectedId(null)} className="hover:bg-white/10 rounded-full">
                    <X className="h-4 w-4" />
                  </Button>
                </div>
                
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="px-2 py-0.5 rounded-full bg-primary/20 border border-primary/30 text-[10px] font-black text-primary uppercase tracking-tighter">
                      Top Rated
                    </div>
                    <div className="text-[10px] text-white/40 font-bold uppercase">ID: #{selected.id}</div>
                  </div>
                  <h2 className="text-2xl font-black text-white mb-1 tracking-tight leading-none">{selected.name}</h2>
                  <p className="text-white/50 text-sm mb-6 font-medium">{selected.city}, India</p>
                  
                  <div className="grid grid-cols-2 gap-4 mb-6">
                    <div className="bg-white/5 rounded-2xl p-3 border border-white/5">
                      <div className="text-[10px] text-white/30 font-bold uppercase mb-1">Availability</div>
                      <div className="flex items-center gap-2">
                        <Zap className="h-4 w-4 text-primary" />
                        <span className="text-lg font-black text-white">{selected.availableSlots} Slots</span>
                      </div>
                    </div>
                    <div className="bg-white/5 rounded-2xl p-3 border border-white/5">
                      <div className="text-[10px] text-white/30 font-bold uppercase mb-1">Price</div>
                      <div className="flex items-center gap-2">
                        <span className="text-primary font-black text-lg">₹{selected.pricePerUnit}</span>
                        <span className="text-[10px] text-white/40 font-bold">/kWh</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex gap-3">
                    <Button className="flex-1 rounded-2xl font-black h-12 shadow-lg shadow-primary/20 active:scale-95 transition-transform">
                      <Link href={`/booking/${selected.id}`} className="flex items-center gap-2">
                        Book Now <ChevronRight className="h-4 w-4" />
                      </Link>
                    </Button>
                    <Button 
                      variant="outline" 
                      className="rounded-2xl h-12 px-6 border-white/10 hover:bg-white/5 active:scale-95 transition-transform"
                      onClick={() => {
                        const url = `https://www.google.com/maps/dir/?api=1&destination=${selected.lat},${selected.lng}`;
                        window.open(url, '_blank');
                      }}
                    >
                      <Navigation className="h-5 w-5" />
                    </Button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
