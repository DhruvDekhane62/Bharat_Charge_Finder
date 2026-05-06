import { useState } from "react";
import { useRoute, useLocation, Link } from "wouter";
import { MapPin, Zap, Star, Clock, Battery, ChevronLeft, Check, Loader2, CalendarDays, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetStation, useGetStationSlots, useCreateBooking, getListBookingsQueryKey } from "@workspace/api-client-react";
import { useLang } from "@/contexts/LanguageContext";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

const chargerColors: Record<string, string> = {
  AC:   "bg-blue-500/15 text-blue-400 border-blue-500/30",
  DC:   "bg-orange-500/15 text-orange-400 border-orange-500/30",
  Fast: "bg-purple-500/15 text-purple-400 border-purple-500/30",
};

const slotStatusConfig: Record<string, { color: string; label: string; available: boolean }> = {
  available: { color:"bg-green-500/15 border-green-500/40 text-green-400",  label:"Available", available:true  },
  occupied:  { color:"bg-red-500/15 border-red-500/40 text-red-400",        label:"Occupied",  available:false },
  booked:    { color:"bg-yellow-500/15 border-yellow-500/40 text-yellow-400",label:"Booked",   available:false },
  faulty:    { color:"bg-muted border-border text-muted-foreground",          label:"Faulty",   available:false },
};

export default function StationDetail() {
  const { t } = useLang();
  const [, params] = useRoute("/stations/:id");
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const stationId = params?.id ?? "";

  const today = new Date().toISOString().split("T")[0];
  const [selectedDate, setSelectedDate] = useState(today);
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);
  const [duration, setDuration] = useState(1);

  const { data: station, isLoading: stationLoading } = useGetStation(stationId, { query:{ enabled:!!stationId } });
  const { data: slots = [], isLoading: slotsLoading } = useGetStationSlots(stationId, { date:selectedDate }, { query:{ enabled:!!stationId } });
  const createBooking = useCreateBooking();
  const selectedSlot = slots.find(s=>String(s.id)===selectedSlotId);

  const handleBook = () => {
    if (!selectedSlotId||!selectedSlot) return;
    createBooking.mutate({ data:{ stationId, slotId:selectedSlotId, scheduledTime:`${selectedDate}T${selectedSlot.startTime}`, duration } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey:getListBookingsQueryKey() });
        toast({ title:t("bookingConfirmed"), description:`Slot ${selectedSlot.slotNumber} booked at ${station?.name}` });
        setLocation("/dashboard");
      },
      onError: () => toast({ title:"Booking failed", description:"Please try again.", variant:"destructive" }),
    });
  };

  if (stationLoading) {
    return <div className="max-w-4xl mx-auto px-4 py-8 space-y-4">
      <Skeleton className="h-10 w-48"/><Skeleton className="h-48 rounded-sm"/><Skeleton className="h-64 rounded-sm"/>
    </div>;
  }

  if (!station) {
    return <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
      <AlertCircle className="h-12 w-12 text-muted-foreground"/>
      <h2 className="text-xl font-bold">Station not found</h2>
      <Link href="/stations"><Button variant="outline" className="rounded-sm">{t("back")}</Button></Link>
    </div>;
  }

  const estimatedCost = selectedSlot ? (parseFloat(String(station.pricePerUnit))*duration*10).toFixed(2) : null;

  return (
    <div className="min-h-screen bg-background">
      {/* Page header */}
      <div className="border-b border-border bg-card">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Link href="/stations">
            <button className="flex items-center gap-1.5 text-muted-foreground hover:text-foreground text-sm mb-5 transition-colors" data-testid="button-back">
              <ChevronLeft className="h-4 w-4"/> {t("back")}
            </button>
          </Link>
          <div className="flex items-start gap-4">
            <div className="bg-primary/15 p-3 rounded-sm flex-shrink-0">
              <Zap className="h-8 w-8 text-primary"/>
            </div>
            <div className="flex-1">
              <h1 className="text-2xl sm:text-3xl font-black mb-1">{station.name}</h1>
              <p className="text-muted-foreground flex items-center gap-1.5 text-sm">
                <MapPin className="h-4 w-4"/> {station.address}, {station.city}
              </p>
              <div className="flex flex-wrap items-center gap-3 mt-3">
                <div className="flex items-center gap-1.5 text-sm">
                  <Star className="h-4 w-4 text-yellow-400 fill-yellow-400"/>
                  <span className="font-semibold">{station.rating}</span>
                </div>
                <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                  <Clock className="h-4 w-4"/> {station.operatingHours}
                </div>
                <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                  <Battery className="h-4 w-4"/>
                  <span className="text-primary font-semibold">{station.availableSlots}</span>/{station.totalSlots} slots
                </div>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 mt-4">
            {(station.chargerTypes as string[]).map(type=>(
              <span key={type} className={`px-3 py-1 rounded-sm text-xs font-bold border ${chargerColors[type]??""}`}>{type} Charging</span>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Slot selection */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-card border border-border rounded-sm p-5">
            <h2 className="font-bold text-lg mb-4 flex items-center gap-2">
              <CalendarDays className="h-5 w-5 text-primary"/> {t("selectDate")}
            </h2>
            <input data-testid="input-date" type="date" min={today} value={selectedDate}
              onChange={e=>{ setSelectedDate(e.target.value); setSelectedSlotId(null); }}
              className="w-full px-3 py-2 rounded-sm border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>

          <div className="bg-card border border-border rounded-sm p-5">
            <h2 className="font-bold text-lg mb-4 flex items-center gap-2">
              <Battery className="h-5 w-5 text-primary"/> {t("selectSlot")}
            </h2>
            {slotsLoading ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {[...Array(6)].map((_,i)=><Skeleton key={i} className="h-20 rounded-sm"/>)}
              </div>
            ) : slots.length===0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Battery className="h-8 w-8 mx-auto mb-2 opacity-50"/>
                <p>No slots available for this date</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {slots.map(slot=>{
                  const sc = slotStatusConfig[slot.status]??slotStatusConfig.available;
                  const isSelected = String(slot.id)===selectedSlotId;
                  return (
                    <button key={slot.id} data-testid={`slot-${slot.id}`} disabled={!sc.available}
                      onClick={()=>setSelectedSlotId(isSelected?null:String(slot.id))}
                      className={`relative rounded-sm border-2 p-3 text-left transition-all ${
                        isSelected ? "border-primary bg-primary/10 shadow-md"
                        : sc.available ? "border-border hover:border-primary/50 hover:bg-muted/50"
                        : `${sc.color} cursor-not-allowed opacity-60`
                      }`}
                    >
                      {isSelected && <div className="absolute top-2 right-2 bg-primary rounded-full p-0.5"><Check className="h-3 w-3 text-white"/></div>}
                      <p className="font-bold text-sm">Slot #{slot.slotNumber}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{slot.chargerType}</p>
                      <p className="text-xs mt-1 font-medium">{slot.startTime} – {slot.endTime}</p>
                      <span className={`inline-flex items-center mt-1.5 px-1.5 py-0.5 rounded-sm text-xs font-semibold ${sc.available?"bg-green-500/10 text-green-400":""}`}>
                        {sc.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Booking summary */}
        <div className="space-y-4">
          <div className="bg-card border border-border rounded-sm p-5 sticky top-20">
            <h2 className="font-bold text-lg mb-4">Booking Summary</h2>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">{t("stationName")}</span>
                <span className="font-semibold text-right max-w-[120px] leading-tight">{station.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">{t("city")}</span>
                <span className="font-semibold">{station.city}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">{t("price")}</span>
                <span className="font-semibold">₹{station.pricePerUnit}/kWh</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">{t("chargerType")}</span>
                <span className="font-semibold">{selectedSlot?.chargerType??"—"}</span>
              </div>
              <hr className="border-border"/>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">{t("selectDuration")}</span>
                <div className="flex items-center gap-2">
                  <button onClick={()=>setDuration(d=>Math.max(1,d-1))} className="w-7 h-7 rounded-sm border border-border hover:bg-muted flex items-center justify-center font-bold" data-testid="button-duration-minus">–</button>
                  <span className="font-bold w-6 text-center">{duration}</span>
                  <button onClick={()=>setDuration(d=>Math.min(8,d+1))} className="w-7 h-7 rounded-sm border border-border hover:bg-muted flex items-center justify-center font-bold" data-testid="button-duration-plus">+</button>
                  <span className="text-muted-foreground">{t("hour")}</span>
                </div>
              </div>
              {estimatedCost && (
                <div className="flex justify-between items-center bg-primary/10 border border-primary/20 rounded-sm p-3 mt-2">
                  <span className="font-semibold">{t("totalCost")}</span>
                  <span className="font-black text-xl text-primary">₹{estimatedCost}</span>
                </div>
              )}
            </div>
            <Button className="w-full mt-4 font-bold h-11 rounded-sm" disabled={!selectedSlotId||createBooking.isPending} onClick={handleBook} data-testid="button-book-now">
              {createBooking.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2"/> : <Zap className="h-4 w-4 mr-2"/>}
              {t("bookNow")}
            </Button>
            {!selectedSlotId && <p className="text-xs text-muted-foreground text-center mt-2">Select a slot to continue</p>}
          </div>

          <div className="bg-card border border-border rounded-sm p-4 text-sm space-y-2">
            <h3 className="font-semibold mb-2">Station Info</h3>
            <div className="flex gap-1.5 text-muted-foreground">
              <MapPin className="h-4 w-4 shrink-0 mt-0.5 text-primary"/><span>{station.address}</span>
            </div>
            <div className="flex gap-1.5 text-muted-foreground">
              <Clock className="h-4 w-4 shrink-0 mt-0.5 text-primary"/><span>{station.operatingHours}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
