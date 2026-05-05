import { useState } from "react";
import { Link } from "wouter";
import { MapPin, Zap, Star, Filter, ChevronRight, Navigation, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useListStations } from "@workspace/api-client-react";
import { useLang } from "@/contexts/LanguageContext";

const statusConfig: Record<string, { color: string; label: string }> = {
  active: { color: "bg-green-500", label: "Available" },
  maintenance: { color: "bg-yellow-500", label: "Maintenance" },
  inactive: { color: "bg-gray-400", label: "Offline" },
};

// Simulated marker positions for visual map representation
const markerPositions = [
  { top: "20%", left: "25%" },
  { top: "35%", left: "55%" },
  { top: "50%", left: "30%" },
  { top: "30%", left: "70%" },
  { top: "65%", left: "50%" },
  { top: "45%", left: "75%" },
  { top: "70%", left: "25%" },
  { top: "55%", left: "15%" },
];

export default function MapLocator() {
  const { t } = useLang();
  const [chargerType, setChargerType] = useState("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const { data: stations = [], isLoading } = useListStations({
    chargerType: chargerType !== "all" ? chargerType : undefined,
  });

  const selected = stations.find((s) => String(s.id) === selectedId);

  return (
    <div className="h-[calc(100vh-4rem)] flex flex-col">
      {/* Top bar */}
      <div className="bg-card border-b border-border px-4 py-3 flex items-center gap-3 z-10 flex-shrink-0">
        <h1 className="font-black text-lg">{t("liveMap")}</h1>
        <span className="text-muted-foreground text-sm hidden sm:block">—</span>
        <span className="text-muted-foreground text-sm hidden sm:block">{t("liveMapSubtitle")}</span>
        <div className="ml-auto flex items-center gap-2">
          <Select value={chargerType} onValueChange={setChargerType}>
            <SelectTrigger className="w-40 h-8 text-sm" data-testid="select-charger-filter">
              <Filter className="h-3.5 w-3.5 mr-1 text-muted-foreground" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("allTypes")}</SelectItem>
              <SelectItem value="AC">AC</SelectItem>
              <SelectItem value="DC">DC</SelectItem>
              <SelectItem value="Fast">Fast</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Map Panel */}
        <div className="flex-1 relative bg-slate-900 overflow-hidden">
          {/* OSM Embed */}
          <iframe
            src="https://www.openstreetmap.org/export/embed.html?bbox=72.0,17.0,88.0,28.0&layer=mapnik"
            className="absolute inset-0 w-full h-full border-0 opacity-60"
            title="India Map"
          />

          {/* Overlay gradient */}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/30 via-transparent to-slate-900/10 pointer-events-none" />

          {/* Station Markers */}
          {!isLoading && stations.slice(0, 8).map((station, i) => {
            const pos = markerPositions[i % markerPositions.length];
            const isSelected = String(station.id) === selectedId;
            const sc = statusConfig[station.status] ?? statusConfig.active;
            return (
              <button
                key={station.id}
                data-testid={`marker-station-${station.id}`}
                onClick={() => setSelectedId(isSelected ? null : String(station.id))}
                style={{ top: pos.top, left: pos.left }}
                className="absolute transform -translate-x-1/2 -translate-y-1/2 group z-10"
              >
                <div className={`relative ${isSelected ? "scale-125" : "hover:scale-110"} transition-transform`}>
                  <div className={`absolute -inset-1 ${sc.color} rounded-full opacity-30 animate-ping`} style={{ animationDuration: "2s" }} />
                  <div className={`w-10 h-10 rounded-full ${isSelected ? "bg-primary" : "bg-slate-800"} border-2 ${isSelected ? "border-primary" : "border-white/30"} flex items-center justify-center shadow-lg`}>
                    <Zap className={`h-4 w-4 ${isSelected ? "text-white fill-white" : "text-primary"}`} />
                  </div>
                  {/* Tooltip */}
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 bg-slate-800 border border-white/10 rounded-lg px-2.5 py-1.5 text-white text-xs font-medium whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-xl">
                    {station.name}
                    <div className="flex items-center gap-1 mt-0.5">
                      <div className={`w-1.5 h-1.5 rounded-full ${sc.color}`} />
                      <span className="text-white/60">{station.availableSlots}/{station.totalSlots} slots</span>
                    </div>
                  </div>
                </div>
              </button>
            );
          })}

          {/* Legend */}
          <div className="absolute bottom-4 left-4 bg-slate-900/90 border border-white/10 rounded-xl p-3 text-xs text-white space-y-1.5 backdrop-blur-sm">
            <div className="font-semibold mb-2 text-white/60">LEGEND</div>
            <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-green-500" /> Available</div>
            <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-yellow-500" /> Maintenance</div>
            <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-gray-400" /> Offline</div>
          </div>
        </div>

        {/* Side Panel */}
        <div className="w-80 flex-shrink-0 border-l border-border bg-background overflow-y-auto flex flex-col">
          {selected ? (
            /* Selected station detail */
            <div className="p-4 space-y-4">
              <div className="bg-gradient-to-br from-slate-800 to-green-950 rounded-xl p-4 text-white">
                <div className="flex items-start gap-3">
                  <div className="bg-primary/20 p-2 rounded-lg flex-shrink-0">
                    <Zap className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-bold">{selected.name}</h3>
                    <p className="text-white/60 text-sm flex items-center gap-1 mt-1">
                      <MapPin className="h-3.5 w-3.5" />
                      {selected.address}, {selected.city}
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="bg-card border border-card-border rounded-xl p-3 text-center">
                  <p className="text-xs text-muted-foreground mb-1">Available Slots</p>
                  <p className="font-black text-xl text-primary">{selected.availableSlots}<span className="text-muted-foreground text-sm font-normal">/{selected.totalSlots}</span></p>
                </div>
                <div className="bg-card border border-card-border rounded-xl p-3 text-center">
                  <p className="text-xs text-muted-foreground mb-1">Price</p>
                  <p className="font-black text-xl">₹{selected.pricePerUnit}<span className="text-muted-foreground text-sm font-normal">/kWh</span></p>
                </div>
              </div>

              <div className="bg-card border border-card-border rounded-xl p-3 space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground flex items-center gap-1.5"><Star className="h-3.5 w-3.5 text-yellow-500 fill-yellow-500" /> Rating</span>
                  <span className="font-semibold">{selected.rating} / 5.0</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" /> Hours</span>
                  <span className="font-semibold">{selected.operatingHours}</span>
                </div>
                <div className="flex items-start gap-1.5 text-sm pt-1">
                  <span className="text-muted-foreground shrink-0">Chargers</span>
                  <div className="flex flex-wrap gap-1 justify-end flex-1">
                    {(selected.chargerTypes as string[]).map((ct) => (
                      <span key={ct} className="px-1.5 py-0.5 rounded text-xs font-semibold bg-primary/10 text-primary">{ct}</span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex gap-2">
                <Button variant="outline" size="sm" className="flex-1" onClick={() => setSelectedId(null)}>
                  {t("back")}
                </Button>
                <Link href={`/stations/${selected.id}`} className="flex-1">
                  <Button size="sm" className="w-full" data-testid={`button-go-station-${selected.id}`}>
                    {t("bookSlot")}
                    <ChevronRight className="h-4 w-4 ml-1" />
                  </Button>
                </Link>
              </div>
            </div>
          ) : (
            /* Station list */
            <div>
              <div className="p-3 border-b border-border">
                <p className="text-sm font-semibold">
                  {isLoading ? "Loading stations..." : `${stations.length} stations found`}
                </p>
              </div>
              <div className="divide-y divide-border">
                {isLoading ? (
                  [...Array(5)].map((_, i) => (
                    <div key={i} className="p-3">
                      <Skeleton className="h-16 rounded-lg" />
                    </div>
                  ))
                ) : (
                  stations.map((station) => {
                    const sc = statusConfig[station.status] ?? statusConfig.active;
                    return (
                      <button
                        key={station.id}
                        data-testid={`list-station-${station.id}`}
                        onClick={() => setSelectedId(String(station.id))}
                        className="w-full text-left p-3 hover:bg-muted/50 transition-colors"
                      >
                        <div className="flex items-start gap-2">
                          <div className={`mt-1 w-2 h-2 rounded-full flex-shrink-0 ${sc.color}`} />
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-sm truncate">{station.name}</p>
                            <p className="text-muted-foreground text-xs truncate">{station.city} · ₹{station.pricePerUnit}/kWh</p>
                            <div className="flex items-center gap-2 mt-1">
                              <span className="text-xs font-medium text-primary">{station.availableSlots} slots</span>
                              <span className="text-xs text-muted-foreground flex items-center gap-0.5">
                                <Star className="h-2.5 w-2.5 fill-yellow-500 text-yellow-500" />
                                {station.rating}
                              </span>
                            </div>
                          </div>
                          <Navigation className="h-4 w-4 text-muted-foreground flex-shrink-0 mt-1" />
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
