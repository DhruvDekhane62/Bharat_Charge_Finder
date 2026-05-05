import { useState } from "react";
import { Link } from "wouter";
import { MapPin, Zap, Star, Clock, Battery, ChevronRight, Search, Filter } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useListStations } from "@workspace/api-client-react";
import { useLang } from "@/contexts/LanguageContext";

const chargerColors: Record<string, string> = {
  AC: "bg-blue-500/10 text-blue-500 border-blue-500/20",
  DC: "bg-orange-500/10 text-orange-500 border-orange-500/20",
  Fast: "bg-purple-500/10 text-purple-500 border-purple-500/20",
};

const statusColors: Record<string, string> = {
  active: "bg-green-500/10 text-green-500 border-green-500/20",
  inactive: "bg-gray-500/10 text-gray-500 border-gray-500/20",
  maintenance: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20",
};

export default function Stations() {
  const { t } = useLang();
  const [search, setSearch] = useState("");
  const [chargerType, setChargerType] = useState("all");
  const [city, setCity] = useState("all");

  const { data: stations = [], isLoading } = useListStations({
    chargerType: chargerType !== "all" ? chargerType : undefined,
    city: city !== "all" ? city : undefined,
  });

  const filtered = stations.filter((s) =>
    search === "" ||
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.city.toLowerCase().includes(search.toLowerCase()) ||
    s.address.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-card border-b border-border px-4 py-6 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-2xl font-black mb-1">{t("findStations")}</h1>
          <p className="text-muted-foreground text-sm">
            {filtered.length} charging stations across India
          </p>

          {/* Filters */}
          <div className="mt-4 flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                data-testid="input-search"
                className="pl-9"
                placeholder={t("searchStations")}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <Select value={chargerType} onValueChange={setChargerType}>
              <SelectTrigger className="w-full sm:w-48" data-testid="select-charger-type">
                <Filter className="h-4 w-4 mr-2 text-muted-foreground" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t("allTypes")}</SelectItem>
                <SelectItem value="AC">AC Charging</SelectItem>
                <SelectItem value="DC">DC Charging</SelectItem>
                <SelectItem value="Fast">Fast Charging</SelectItem>
              </SelectContent>
            </Select>
            <Select value={city} onValueChange={setCity}>
              <SelectTrigger className="w-full sm:w-48" data-testid="select-city">
                <MapPin className="h-4 w-4 mr-2 text-muted-foreground" />
                <SelectValue placeholder="All Cities" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Cities</SelectItem>
                <SelectItem value="Mumbai">Mumbai</SelectItem>
                <SelectItem value="Delhi">Delhi</SelectItem>
                <SelectItem value="Bangalore">Bangalore</SelectItem>
                <SelectItem value="Chennai">Chennai</SelectItem>
                <SelectItem value="Hyderabad">Hyderabad</SelectItem>
                <SelectItem value="Pune">Pune</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Station Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <Skeleton key={i} className="h-64 rounded-2xl" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <Battery className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No stations found</h3>
            <p className="text-muted-foreground text-sm">Try adjusting your filters</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((station) => (
              <div
                key={station.id}
                data-testid={`card-station-${station.id}`}
                className="group bg-card border border-card-border rounded-2xl overflow-hidden hover:border-primary/40 hover:shadow-md transition-all"
              >
                {/* Card Header */}
                <div className="bg-gradient-to-br from-slate-800 to-green-950 p-4 relative overflow-hidden">
                  <div className="absolute top-2 right-2">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${statusColors[station.status] ?? statusColors.active}`}>
                      {station.status === "active" ? "Active" : station.status === "maintenance" ? "Maintenance" : "Inactive"}
                    </span>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="bg-primary/20 p-2 rounded-xl">
                      <Zap className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-bold text-white text-sm leading-tight">{station.name}</h3>
                      <p className="text-white/60 text-xs mt-0.5 flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {station.city}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-4 space-y-3">
                  <p className="text-muted-foreground text-xs leading-relaxed line-clamp-1">
                    {station.address}
                  </p>

                  {/* Charger Types */}
                  <div className="flex flex-wrap gap-1.5">
                    {(station.chargerTypes as string[]).map((type) => (
                      <span
                        key={type}
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold border ${chargerColors[type] ?? "bg-gray-500/10 text-gray-500"}`}
                      >
                        {type}
                      </span>
                    ))}
                  </div>

                  {/* Stats row */}
                  <div className="grid grid-cols-3 gap-2 pt-1">
                    <div className="text-center">
                      <p className="text-xs text-muted-foreground">{t("slots")}</p>
                      <p className="font-bold text-sm">
                        <span className="text-primary">{station.availableSlots}</span>
                        <span className="text-muted-foreground">/{station.totalSlots}</span>
                      </p>
                    </div>
                    <div className="text-center border-x border-border">
                      <p className="text-xs text-muted-foreground">{t("price")}</p>
                      <p className="font-bold text-sm">₹{station.pricePerUnit}/kWh</p>
                    </div>
                    <div className="text-center">
                      <p className="text-xs text-muted-foreground">{t("rating")}</p>
                      <p className="font-bold text-sm flex items-center justify-center gap-0.5">
                        <Star className="h-3 w-3 text-yellow-500 fill-yellow-500" />
                        {station.rating}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    {station.operatingHours}
                  </div>

                  <Link href={`/stations/${station.id}`}>
                    <Button
                      className="w-full h-9 text-sm font-semibold mt-1"
                      data-testid={`button-view-station-${station.id}`}
                    >
                      {t("viewDetails")}
                      <ChevronRight className="h-4 w-4 ml-1" />
                    </Button>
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
