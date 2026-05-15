import { useState } from "react";
import { Link } from "wouter";
import { Zap, Star, Clock, ArrowRight, Search, Battery } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useListStations } from "@workspace/api-client-react";
import { useLang } from "@/contexts/LanguageContext";
import { useAuth } from "@/contexts/AuthContext";
import { useLocation } from "wouter";

const chargerBadgeColors: Record<string, string> = {
  AC:   "bg-blue-500/15 text-blue-400 border border-blue-500/30",
  DC:   "bg-orange-500/15 text-orange-400 border border-orange-500/30",
  Fast: "bg-purple-500/15 text-purple-400 border border-purple-500/30",
};

const statusDot: Record<string, string> = {
  active:      "bg-green-500",
  maintenance: "bg-yellow-500",
  inactive:    "bg-gray-500",
};

const chargerTypeOptions = ["All","AC","DC","Fast"];
const cityOptions = ["All Cities","Mumbai","Delhi","Bangalore","Chennai","Hyderabad","Pune","Ahmedabad","Noida"];

export default function Stations() {
  const { t } = useLang();
  const { isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const [search, setSearch] = useState("");
  const [chargerType, setChargerType] = useState("All");
  const [city, setCity] = useState("All Cities");

  const handleBooking = (id: string) => {
    if (!isAuthenticated) {
      setLocation(`/login?redirect=/booking/${id}`);
    } else {
      setLocation(`/booking/${id}`);
    }
  };

  const { data: stations = [], isLoading } = useListStations({
    chargerType: chargerType!=="All"?chargerType:undefined,
    city: city!=="All Cities"?city:undefined,
  }, {
    query: {
      refetchInterval: 5000, // Update every 5 seconds for real-time feel
      queryKey: ['/api/stations', chargerType, city]
    }
  });

  const filtered = stations.filter(s =>
    search===""||s.name.toLowerCase().includes(search.toLowerCase())||s.city.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border bg-card">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-10">
          <p className="text-xs font-bold tracking-[0.25em] uppercase text-muted-foreground mb-2">Network</p>
          <h1 className="text-4xl lg:text-5xl font-black mb-6">Charging Stations</h1>
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"/>
              <input data-testid="input-search" type="text" placeholder={t("searchStations")} value={search} onChange={e=>setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 text-sm border border-border rounded-sm bg-background focus:outline-none focus:ring-1 focus:ring-primary placeholder:text-muted-foreground"
              />
            </div>
            <div className="flex gap-1.5 flex-wrap">
              {chargerTypeOptions.map(type=>(
                <button key={type} data-testid={`filter-type-${type}`} onClick={()=>setChargerType(type)}
                  className={`px-4 py-2 text-sm font-semibold rounded-sm border transition-colors ${
                    chargerType===type ? "bg-primary text-white border-primary" : "border-border text-muted-foreground hover:text-foreground hover:border-foreground"
                  }`}
                >{type}</button>
              ))}
            </div>
            <select data-testid="select-city" value={city} onChange={e=>setCity(e.target.value)}
              className="px-3 py-2.5 text-sm border border-border rounded-sm bg-background focus:outline-none focus:ring-1 focus:ring-primary text-foreground"
            >
              {cityOptions.map(c=><option key={c}>{c}</option>)}
            </select>
          </div>
          {!isLoading && <p className="text-xs text-muted-foreground mt-3 font-medium uppercase tracking-wider">{filtered.length} station{filtered.length!==1?"s":""} found</p>}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-10">
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px bg-border rounded-sm overflow-hidden">
            {[...Array(6)].map((_,i)=><Skeleton key={i} className="h-72 rounded-none"/>)}
          </div>
        ) : filtered.length===0 ? (
          <div className="flex flex-col items-center justify-center py-32 text-center">
            <Battery className="h-10 w-10 text-muted-foreground mb-4 opacity-40"/>
            <h3 className="text-lg font-bold mb-1">No stations found</h3>
            <p className="text-muted-foreground text-sm">Try adjusting your filters</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px bg-border rounded-sm overflow-hidden shadow-sm">
            {filtered.map(station=>(
              <div key={station.id} data-testid={`card-station-${station.id}`} className="bg-card p-8 flex flex-col group hover:bg-muted/30 transition-colors">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-1.5">
                    <div className={`w-1.5 h-1.5 rounded-full ${statusDot[station.status]??statusDot.active}`}/>
                    <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                      {station.status==="active"?"Live":station.status==="maintenance"?"Maintenance":"Offline"}
                    </span>
                  </div>
                  <span className="text-xs text-muted-foreground font-medium">{station.city}</span>
                </div>
                <h3 className="text-xl font-black leading-tight mb-1 group-hover:text-primary transition-colors">{station.name}</h3>
                <p className="text-sm text-muted-foreground mb-5 leading-snug">{station.address}</p>
                <div className="flex flex-wrap gap-1.5 mb-6">
                  {(station.chargerTypes as string[]).map(type=>(
                    <span key={type} className={`text-xs font-bold px-2 py-0.5 rounded-sm ${chargerBadgeColors[type]??""}`}>{type}</span>
                  ))}
                </div>
                <div className="mb-1 text-xs text-muted-foreground uppercase tracking-wider font-medium">Starting at</div>
                <div className="text-3xl font-black mb-0.5">₹{station.pricePerUnit}<span className="text-sm font-normal text-muted-foreground">/kWh</span></div>
                <div className="flex items-center gap-4 my-4 text-xs text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Zap className="h-3 w-3 text-primary"/>
                    <span className="font-semibold text-foreground">{station.availableSlots}</span>
                    <span>/{station.totalSlots} slots</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Star className="h-3 w-3 fill-yellow-400 text-yellow-400"/>
                    <span className="font-semibold text-foreground">{station.rating}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="h-3 w-3"/><span>{station.operatingHours}</span>
                  </div>
                </div>
                <div className="mt-auto space-y-2">
                  <button 
                    onClick={() => handleBooking(station.id)}
                    data-testid={`button-view-station-${station.id}`} 
                    className="w-full bg-primary text-white font-bold py-3 px-4 rounded-sm text-sm flex items-center justify-between hover:bg-primary/90 transition-colors"
                  >
                    Book Slot <ArrowRight className="h-4 w-4"/>
                  </button>
                  <Link href="/map">
                    <button className="w-full border border-border font-medium py-2.5 px-4 rounded-sm text-sm flex items-center justify-between text-muted-foreground hover:text-foreground hover:border-foreground transition-colors">
                      View on Map <ArrowRight className="h-3.5 w-3.5"/>
                    </button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
