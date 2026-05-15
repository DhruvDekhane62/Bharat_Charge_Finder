import { useState, useEffect } from "react";
import { useRoute, useLocation } from "wouter";
import { 
  Calendar, Clock, CreditCard, ChevronLeft, MapPin, Zap, 
  ShieldCheck, AlertCircle, CheckCircle2, ArrowRight,
  Loader2
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  useGetStation, 
  useGetStationSlots, 
  useCreateBooking,
  getListBookingsQueryKey
} from "@workspace/api-client-react";
import { toast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { useQueryClient } from "@tanstack/react-query";

export default function Booking() {
  const [, params] = useRoute("/booking/:id");
  const [, setLocation] = useLocation();
  const { isAuthenticated, user } = useAuth();
  const stationId = params?.id || "";
  const queryClient = useQueryClient();

  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [duration, setDuration] = useState(1); // Hours
  const [step, setStep] = useState(1); // 1: Select Slot, 2: Payment/Confirm, 3: Success

  // Fetch Station Details
  const { data: station, isLoading: isStationLoading } = useGetStation(stationId, {
    query: { enabled: !!stationId, queryKey: ['/api/stations', stationId] }
  });

  // Fetch Available Slots
  const { data: slots = [], isLoading: isSlotsLoading } = useGetStationSlots(stationId, {
    date: selectedDate
  }, {
    query: { enabled: !!stationId && !!selectedDate, queryKey: ['/api/stations', stationId, 'slots', selectedDate] }
  });

  const selectedSlot = slots.find(s => s.id === selectedSlotId);

  // Booking Mutation
  const { mutate: createBooking, isPending: isBookingPending } = useCreateBooking({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListBookingsQueryKey() });
        setStep(3);
        toast({ title: "Success!", description: "Your charging slot has been booked." });
      },
      onError: (error: any) => {
        toast({ 
          title: "Booking Failed", 
          description: error?.response?.data?.detail || error?.response?.data?.message || "Something went wrong. Please try again.",
          variant: "destructive"
        });
      }
    }
  });

  useEffect(() => {
    if (!isAuthenticated) {
      toast({ title: "Authentication Required", description: "Please login to book a station." });
      setLocation(`/login?redirect=/booking/${stationId}`);
    }
  }, [isAuthenticated, setLocation, stationId]);

  if (isStationLoading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <Zap className="h-12 w-12 text-primary animate-pulse" />
          <p className="text-muted-foreground animate-pulse">Fetching station details...</p>
        </div>
      </div>
    );
  }

  if (!station) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 bg-background">
        <AlertCircle className="h-16 w-16 text-destructive mb-4" />
        <h1 className="text-2xl font-bold mb-2">Station Not Found</h1>
        <Button onClick={() => setLocation("/map")}>Return to Map</Button>
      </div>
    );
  }

  // Calculate Costs
  const basePrice = (station.pricePerUnit || 12) * 10 * duration; // Assuming 10 units per hour for simplicity
  const platformFee = 5;
  const gst = basePrice * 0.18;
  const totalAmount = basePrice + platformFee + gst;

  const handleConfirm = () => {
    if (!selectedSlotId) {
      toast({ title: "Error", description: "Please select a time slot.", variant: "destructive" });
      return;
    }
    setStep(2);
  };

  const handleFinalize = () => {
    if (!selectedSlotId || !selectedSlot) return;

    createBooking({
      data: {
        stationId: stationId,
        slotId: selectedSlotId,
        scheduledTime: `${selectedDate}T${selectedSlot.startTime}`,
        duration: duration * 60, // Convert to minutes
      }
    });
  };

  return (
    <div className="flex-1 bg-background flex flex-col items-center p-6 sm:p-12">
      <div className="w-full max-w-4xl">
        <Button 
          variant="ghost" 
          onClick={() => step === 1 ? setLocation(`/stations/${station.id}`) : setStep(step - 1)}
          className="mb-8 hover:bg-white/5 gap-2"
        >
          <ChevronLeft className="h-4 w-4" /> {step === 1 ? "Back to Station" : "Back"}
        </Button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Station Info */}
          <div className="lg:col-span-1 space-y-6">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="glass-panel p-6 rounded-3xl premium-border"
            >
              <div className="aspect-video rounded-2xl bg-muted mb-4 overflow-hidden">
                <img 
                  src={station.image_url || `https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&q=80&w=800`} 
                  alt={station.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <h2 className="text-xl font-bold mb-2">{station.name}</h2>
              <div className="flex items-center gap-2 text-muted-foreground text-sm mb-4">
                <MapPin className="h-4 w-4 text-primary" />
                {station.city}, {station.state}
              </div>
              
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Status</span>
                  <Badge variant={station.status === "active" ? "default" : "secondary"}>
                    {station.status}
                  </Badge>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Power</span>
                  <span className="font-medium text-primary">22 kW</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Price</span>
                  <span className="font-medium">₹{station.pricePerUnit || 12} / unit</span>
                </div>
              </div>
            </motion.div>

            <div className="glass-panel p-6 rounded-3xl border-white/5 bg-white/5">
              <h3 className="font-semibold mb-4 flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-primary" /> Booking Protection
              </h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Free cancellation up to 30 mins before the slot. Full refund on maintenance issues.
              </p>
            </div>
          </div>

          {/* Right Column: Booking Flow */}
          <div className="lg:col-span-2">
            <AnimatePresence mode="wait">
              {step === 1 && (
                <motion.div
                  key="step1"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-6"
                >
                  <div className="flex items-center justify-between mb-2">
                    <h1 className="text-3xl font-bold tracking-tight">Reserve Slot</h1>
                    <Badge variant="outline" className="px-3 py-1 bg-primary/10 text-primary border-primary/20">Step 1 of 2</Badge>
                  </div>

                  <Card className="glass-panel border-white/10 rounded-3xl overflow-hidden">
                    <CardContent className="p-8">
                      <div className="flex flex-col gap-6">
                        <div>
                          <label className="text-sm font-medium text-muted-foreground mb-3 block flex items-center gap-2">
                            <Calendar className="h-4 w-4" /> Select Date
                          </label>
                          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
                            {[0,1,2,3,4,5].map(offset => {
                              const d = new Date();
                              d.setDate(d.getDate() + offset);
                              const iso = d.toISOString().split('T')[0];
                              const isSelected = selectedDate === iso;
                              return (
                                <button
                                  key={iso}
                                  onClick={() => setSelectedDate(iso)}
                                  className={`flex flex-col items-center justify-center min-w-[80px] p-4 rounded-2xl border transition-all ${
                                    isSelected 
                                    ? "bg-primary border-primary text-white shadow-lg shadow-primary/20 scale-105" 
                                    : "bg-white/5 border-white/10 hover:border-white/20"
                                  }`}
                                >
                                  <span className="text-xs opacity-70 uppercase font-bold">
                                    {d.toLocaleDateString('en-US', { weekday: 'short' })}
                                  </span>
                                  <span className="text-lg font-bold">{d.getDate()}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div>
                          <label className="text-sm font-medium text-muted-foreground mb-3 block">
                            Charging Duration (Hours)
                          </label>
                          <div className="flex gap-2">
                            {[1, 2, 3, 4].map(h => (
                              <Button
                                key={h}
                                variant={duration === h ? "default" : "outline"}
                                onClick={() => setDuration(h)}
                                className="rounded-xl flex-1"
                              >
                                {h}h
                              </Button>
                            ))}
                          </div>
                        </div>

                        <div>
                          <label className="text-sm font-medium text-muted-foreground mb-3 block flex items-center gap-2">
                            <Clock className="h-4 w-4" /> Select Start Time
                          </label>
                          {isSlotsLoading ? (
                            <div className="flex items-center gap-2 text-muted-foreground py-4">
                              <Loader2 className="h-4 w-4 animate-spin text-primary" />
                              <span>Loading available slots...</span>
                            </div>
                          ) : (
                            <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                              {slots.map((slot: any) => {
                                // Add 2 hours for end time
                                const startTime = slot.startTime;
                                const isSelected = selectedSlotId === slot.id;
                                const isAvailable = slot.status === 'available';

                                return (
                                  <button
                                    key={slot.id}
                                    disabled={!isAvailable}
                                    onClick={() => setSelectedSlotId(slot.id)}
                                    className={`p-3 rounded-xl border text-sm transition-all ${
                                      isSelected
                                      ? "bg-primary/20 border-primary text-primary shadow-lg ring-2 ring-primary/20"
                                      : !isAvailable 
                                        ? "bg-muted text-muted-foreground cursor-not-allowed border-transparent opacity-50"
                                        : "bg-white/5 border-white/10 hover:border-white/20"
                                    }`}
                                  >
                                    <div className="font-bold">{startTime}</div>
                                    <div className="text-[10px] opacity-60 uppercase tracking-tighter">Slot #{slot.slotNumber}</div>
                                  </button>
                                );
                              })}
                              {slots.length === 0 && (
                                <p className="col-span-full text-center py-4 text-muted-foreground italic">
                                  No slots available for this date.
                                </p>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Button 
                    size="lg" 
                    className="w-full h-14 rounded-2xl text-lg font-bold shadow-2xl shadow-primary/20 group"
                    onClick={handleConfirm}
                    disabled={!selectedSlotId}
                  >
                    Continue to Summary <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </motion.div>
              )}

              {step === 2 && (
                <motion.div
                  key="step2"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-6"
                >
                  <div className="flex items-center justify-between mb-2">
                    <h1 className="text-3xl font-bold tracking-tight">Booking Summary</h1>
                    <Badge variant="outline" className="px-3 py-1 bg-primary/10 text-primary border-primary/20">Final Step</Badge>
                  </div>

                  <Card className="glass-panel border-white/10 rounded-3xl overflow-hidden overflow-visible">
                    <CardContent className="p-8 space-y-6">
                      <div className="flex justify-between items-start">
                        <div className="space-y-1">
                          <p className="text-sm text-muted-foreground">Booking for</p>
                          <p className="text-xl font-bold">{user?.name || "Premium User"}</p>
                        </div>
                        <div className="text-right space-y-1">
                          <p className="text-sm text-muted-foreground">Slot</p>
                          <p className="text-xl font-bold text-primary">
                            {selectedSlot?.startTime} ({duration}h), {new Date(selectedDate).toLocaleDateString()}
                          </p>
                        </div>
                      </div>

                      <div className="h-px bg-white/10 w-full" />

                      <div className="space-y-4">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Base Charge ({duration} Hour)</span>
                          <span>₹{basePrice.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Platform Fee</span>
                          <span>₹{platformFee.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">GST (18%)</span>
                          <span>₹{gst.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between pt-4 border-t border-white/5">
                          <span className="text-lg font-bold">Total Amount</span>
                          <span className="text-lg font-bold text-primary">₹{totalAmount.toFixed(2)}</span>
                        </div>
                      </div>

                      <div className="bg-primary/5 rounded-2xl p-4 border border-primary/10 flex gap-3 items-center">
                        <CreditCard className="h-5 w-5 text-primary" />
                        <span className="text-sm">Payment will be deducted from your Wallet balance.</span>
                      </div>
                    </CardContent>
                  </Card>

                  <div className="flex gap-4">
                    <Button 
                      variant="outline" 
                      className="flex-1 h-14 rounded-2xl border-white/10 hover:bg-white/5"
                      onClick={() => setStep(1)}
                      disabled={isBookingPending}
                    >
                      Change Details
                    </Button>
                    <Button 
                      className="flex-[2] h-14 rounded-2xl text-lg font-bold shadow-2xl shadow-primary/20"
                      onClick={handleFinalize}
                      disabled={isBookingPending}
                    >
                      {isBookingPending ? (
                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      ) : (
                        "Pay & Confirm"
                      )}
                    </Button>
                  </div>
                </motion.div>
              )}

              {step === 3 && (
                <motion.div
                  key="step3"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex flex-col items-center justify-center space-y-6 pt-12"
                >
                  <div className="relative">
                    <div className="absolute inset-0 bg-primary/20 blur-3xl rounded-full animate-pulse" />
                    <CheckCircle2 className="h-24 w-24 text-primary relative z-10" />
                  </div>
                  <div className="text-center space-y-2">
                    <h1 className="text-4xl font-extrabold tracking-tight">Booking Confirmed!</h1>
                    <p className="text-muted-foreground max-w-sm mx-auto">
                      Your charging session is scheduled for <span className="text-foreground font-semibold">
                        {selectedSlot?.startTime}
                      </span> at <span className="text-foreground font-semibold">{station.name}</span>.
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-4 w-full max-w-sm">
                    <Button 
                      variant="outline" 
                      className="h-12 rounded-xl border-white/10"
                      onClick={() => setLocation("/dashboard")}
                    >
                      View in My Bookings
                    </Button>
                    <Button 
                      className="h-12 rounded-xl"
                      onClick={() => setLocation("/map")}
                    >
                      Back to Map
                    </Button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
