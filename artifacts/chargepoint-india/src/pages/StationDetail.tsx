import { useState } from "react";
import { useRoute, useLocation, Link } from "wouter";
import { MapPin, Zap, Star, Clock, Battery, ChevronLeft, Check, Loader2, CalendarDays, AlertCircle, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetStation, useGetStationSlots, useCreateBooking, getListBookingsQueryKey } from "@workspace/api-client-react";
import { useLang } from "@/contexts/LanguageContext";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";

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
  const stationId = params?.id ?? "";

  const { data: station, isLoading: stationLoading } = useGetStation(stationId, { query:{ enabled:!!stationId, queryKey: ['/api/stations', stationId] } });
  
  const { isAuthenticated } = useAuth();

  const [rating, setRating] = useState<number>(5);
  const [comment, setComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const handleBookRedirect = () => {
    if (!isAuthenticated) {
      setLocation(`/login?redirect=/booking/${stationId}`);
    } else {
      setLocation(`/booking/${stationId}`);
    }
  };

  const submitFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast({ title: "Login required", description: "Please login to leave feedback.", variant: "destructive" });
      setLocation(`/login?redirect=/stations/${stationId}`);
      return;
    }
    if (!comment.trim()) return;

    setIsSubmitting(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`/api/stations/${stationId}/reviews`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ rating, comment })
      });
      
      if (!res.ok) throw new Error("Failed to submit feedback");
      
      toast({ title: "Feedback submitted", description: "Thank you for your review!" });
      setComment("");
      queryClient.invalidateQueries({ queryKey: ['/api/stations'] });
      queryClient.invalidateQueries({ queryKey: ['/api/stations', stationId] });
    } catch (err) {
      toast({ title: "Error", description: "Could not submit feedback.", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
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
            <Button size="lg" className="hidden sm:flex font-bold rounded-sm shadow-lg shadow-primary/20" onClick={handleBookRedirect}>
              {t("bookNow")} <Zap className="ml-2 h-4 w-4 fill-current"/>
            </Button>
          </div>
          <div className="flex flex-wrap gap-2 mt-4">
            {(station.chargerTypes as string[]).map(type=>(
              <span key={type} className={`px-3 py-1 rounded-sm text-xs font-bold border ${chargerColors[type]??""}`}>{type} Charging</span>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <div className="relative aspect-video rounded-sm overflow-hidden bg-muted border border-border">
              <img 
                src={station.image_url || "https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&q=80&w=1200"} 
                alt={station.name}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="space-y-4">
              <h2 className="text-xl font-bold">About this Station</h2>
              <p className="text-muted-foreground leading-relaxed">
                Experience premium EV charging at {station.name}. Located in the heart of {station.city}, this station offers reliable {station.chargerTypes?.join(" and ")} charging options for all compatible electric vehicles.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-sm border border-border bg-card space-y-1">
                <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Price</p>
                <p className="text-2xl font-black text-primary">₹{station.pricePerUnit}<span className="text-sm font-normal text-muted-foreground ml-1">/kWh</span></p>
              </div>
              <div className="p-4 rounded-sm border border-border bg-card space-y-1">
                <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Status</p>
                <p className="text-2xl font-black text-green-500 uppercase">Online</p>
              </div>
            </div>

            {/* Reviews Section */}
            <div className="space-y-6 pt-6 border-t border-border">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <MessageSquare className="h-5 w-5 text-primary" /> Reviews & Feedback
              </h2>
              
              <div className="bg-card border border-border rounded-sm p-6">
                <h3 className="font-bold text-sm mb-4">Leave a Review</h3>
                <form onSubmit={submitFeedback} className="space-y-4">
                  <div className="flex items-center gap-2 mb-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button 
                        key={star} 
                        type="button" 
                        onClick={() => setRating(star)}
                        className="focus:outline-none"
                      >
                        <Star className={`h-6 w-6 ${rating >= star ? 'fill-yellow-400 text-yellow-400' : 'text-muted-foreground'}`} />
                      </button>
                    ))}
                  </div>
                  <textarea 
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Share your experience at this station..."
                    className="w-full bg-background border border-border rounded-sm p-3 text-sm focus:outline-none focus:ring-1 focus:ring-primary min-h-[100px]"
                    required
                  />
                  <Button type="submit" disabled={isSubmitting || !comment.trim()} className="font-bold rounded-sm">
                    {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                    Submit Feedback
                  </Button>
                </form>
              </div>

              <div className="space-y-4">
                {(station as any).reviews && (station as any).reviews.length > 0 ? (
                  ((station as any).reviews as any[]).map((review) => (
                    <div key={review.id} className="bg-card border border-border p-4 rounded-sm">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <p className="font-bold text-sm">{review.userName}</p>
                          <p className="text-xs text-muted-foreground">{new Date(review.createdAt).toLocaleDateString()}</p>
                        </div>
                        <div className="flex">
                          {[...Array(5)].map((_, i) => (
                            <Star key={i} className={`h-3 w-3 ${i < review.rating ? 'fill-yellow-400 text-yellow-400' : 'text-muted-foreground opacity-30'}`} />
                          ))}
                        </div>
                      </div>
                      <p className="text-sm text-foreground mt-2">{review.comment}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground py-4 text-center border border-dashed border-border rounded-sm">
                    No reviews yet. Be the first to review this station!
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-card border border-border rounded-sm p-6 space-y-6">
              <div className="space-y-2">
                <h3 className="font-bold">Reserve a Slot</h3>
                <p className="text-sm text-muted-foreground">Book your charging session in advance to avoid waiting.</p>
              </div>
              <Button className="w-full font-bold h-12 rounded-sm shadow-lg shadow-primary/20" onClick={handleBookRedirect}>
                {t("bookNow")} <Zap className="ml-2 h-4 w-4 fill-current"/>
              </Button>
              <div className="pt-4 border-t border-border space-y-4">
                <div className="flex gap-3 text-sm">
                  <MapPin className="h-4 w-4 text-primary shrink-0"/>
                  <span className="text-muted-foreground">{station.address}, {station.city}, {station.state}</span>
                </div>
                <div className="flex gap-3 text-sm">
                  <Clock className="h-4 w-4 text-primary shrink-0"/>
                  <span className="text-muted-foreground">{station.operatingHours}</span>
                </div>
              </div>
            </div>

            <div className="bg-primary/5 border border-primary/10 rounded-sm p-6">
              <h4 className="font-bold text-sm mb-2">Need Help?</h4>
              <p className="text-xs text-muted-foreground mb-4">Contact our support team for any issues regarding your charging session.</p>
              <Button variant="link" className="p-0 h-auto text-primary text-xs font-bold">Support Center →</Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
