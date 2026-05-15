import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link, useLocation } from "wouter";
import { Zap, Loader2 } from "lucide-react";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useRegisterRequestOtp, useRegisterVerifyOtp } from "@workspace/api-client-react";
import { useLang } from "@/contexts/LanguageContext";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

const schema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: z.enum(["customer", "admin"]),
  vehicleType: z.enum(["2W", "4W", "EV"]).optional(),
});

type FormData = z.infer<typeof schema>;

export default function Register() {
  const { t } = useLang();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { login, isAuthenticated, user } = useAuth();
  
  const [showOtp, setShowOtp] = useState(false);
  const [otp, setOtp] = useState("");

  const requestOtpMutation = useRegisterRequestOtp();
  const verifyOtpMutation = useRegisterVerifyOtp();

  useEffect(() => {
    if (isAuthenticated) {
      setLocation(user?.role === "admin" ? "/admin" : "/dashboard");
    }
  }, [isAuthenticated, user, setLocation]);

  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", email: "", password: "", role: "customer", vehicleType: "4W" },
  });

  const role = form.watch("role");

  const onSendOtp = (data: FormData) => {
    requestOtpMutation.mutate(
      { data: { ...data, role: data.role as any, vehicleType: data.vehicleType as any } },
      {
        onSuccess: () => {
          toast({ title: "OTP Sent!", description: "Please check your email for the verification code." });
          setShowOtp(true);
        },
        onError: (error: any) => {
          toast({ 
            title: "Failed to send OTP", 
            description: error.response?.data?.message || "Please try again.", 
            variant: "destructive" 
          });
        },
      }
    );
  };

  const onVerifyOtp = async () => {
    if (!otp || otp.length < 4) {
      toast({ title: "Invalid OTP", description: "Please enter the code sent to your email.", variant: "destructive" });
      return;
    }

    const regData = form.getValues();
    
    verifyOtpMutation.mutate(
      {
        data: {
          regData: { ...regData, role: regData.role as any, vehicleType: regData.vehicleType as any },
          otpData: {
            email: regData.email,
            otp: otp,
          },
        },
      },
      {
        onSuccess: (res: any) => {
          toast({ title: "Registration complete!", description: "Welcome to Bharat Charge Finder." });
          login(res.token, res.user);
          setLocation("/dashboard");
        },
        onError: (error: any) => {
          toast({ 
            title: "Verification failed", 
            description: error.response?.data?.message || "Invalid OTP code.", 
            variant: "destructive" 
          });
        },
      }
    );
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="bg-card border border-card-border rounded-2xl p-8 shadow-lg">
          <div className="flex items-center justify-center gap-2 mb-8">
            <div className="relative">
              <div className="absolute inset-0 bg-primary rounded-lg blur-sm opacity-50" />
              <div className="relative bg-primary p-2 rounded-lg">
                <Zap className="h-6 w-6 text-white fill-white" />
              </div>
            </div>
            <span className="font-black text-2xl">
              ChargePoint<span className="text-primary"> India</span>
            </span>
          </div>

          <h1 className="text-2xl font-bold text-center mb-2">{showOtp ? "Verify Email" : t("createAccount")}</h1>
          <p className="text-muted-foreground text-center text-sm mb-6">
            {showOtp ? `Enter the code sent to ${form.getValues("email")}` : "Join thousands of EV drivers across India"}
          </p>

          {!showOtp ? (
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSendOtp)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="role"
                  render={({ field }) => (
                    <FormItem className="space-y-3">
                      <FormLabel>I am a...</FormLabel>
                      <FormControl>
                        <Tabs
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                          className="w-full"
                        >
                          <TabsList className="grid w-full grid-cols-2">
                            <TabsTrigger value="customer">Customer / Driver</TabsTrigger>
                            <TabsTrigger value="admin">Platform Admin</TabsTrigger>
                          </TabsList>
                        </Tabs>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("name")}</FormLabel>
                      <FormControl>
                        <Input data-testid="input-name" placeholder="Arjun Kumar" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("email")}</FormLabel>
                      <FormControl>
                        <Input data-testid="input-email" type="email" placeholder="you@example.com" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("password")}</FormLabel>
                      <FormControl>
                        <Input data-testid="input-password" type="password" placeholder="••••••••" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {role === "customer" && (
                  <FormField
                    control={form.control}
                    name="vehicleType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t("vehicleType")}</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-vehicle-type">
                              <SelectValue placeholder="Select vehicle type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="2W">2 Wheeler (Scooter/Bike)</SelectItem>
                            <SelectItem value="4W">4 Wheeler (Car/SUV)</SelectItem>
                            <SelectItem value="EV">Commercial EV</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}

                <Button
                  type="submit"
                  className="w-full"
                  disabled={requestOtpMutation.isPending}
                  data-testid="button-submit"
                >
                  {requestOtpMutation.isPending && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                  Send Verification Code
                </Button>
              </form>
            </Form>
          ) : (
            <div className="space-y-6">
              <div className="space-y-4">
                <FormItem>
                  <FormLabel>Verification Code</FormLabel>
                  <FormControl>
                    <Input
                      type="text"
                      placeholder="Enter OTP"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      className="text-center text-xl tracking-widest font-bold"
                      maxLength={6}
                    />
                  </FormControl>
                </FormItem>

                <Button
                  className="w-full"
                  onClick={onVerifyOtp}
                  disabled={verifyOtpMutation.isPending}
                >
                  {verifyOtpMutation.isPending && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                  Verify & Create Account
                </Button>

                <Button
                  variant="ghost"
                  className="w-full text-sm"
                  onClick={() => setShowOtp(false)}
                >
                  Change Email / Details
                </Button>
              </div>
            </div>
          )}

          <p className="text-center text-sm text-muted-foreground mt-6">
            {t("alreadyHaveAccount")}{" "}
            <Link href="/login">
              <span className="text-primary font-semibold hover:underline cursor-pointer" data-testid="link-login">
                {t("signIn")}
              </span>
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
