import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useLocation, Link } from "wouter";
import { Zap, Loader2, User, ShieldCheck } from "lucide-react";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useLoginUser } from "@workspace/api-client-react";
import { useLang } from "@/contexts/LanguageContext";
import { useAuth } from "@/contexts/AuthContext";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters."),
});

type FormData = z.infer<typeof loginSchema>;

export default function Login() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { t } = useLang();
  const loginMutation = useLoginUser();
  const { login, isAuthenticated, user } = useAuth();
  
  const [otpSent, setOtpSent] = useState(false);
  const [emailForOtp, setEmailForOtp] = useState("");
  const [otpValue, setOtpValue] = useState("");
  const [loginType, setLoginType] = useState<"customer" | "admin">("customer");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      const searchParams = new URLSearchParams(window.location.search);
      const redirectUrl = searchParams.get("redirect");
      if (redirectUrl) {
        setLocation(redirectUrl);
      } else {
        setLocation(user?.role === "admin" ? "/admin" : "/dashboard");
      }
    }
  }, [isAuthenticated, user, setLocation]);

  const form = useForm<FormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data: FormData, type: "customer" | "admin") => {
    setIsLoading(true);
    setLoginType(type);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });
      
      if (!res.ok) {
        throw new Error("Invalid credentials");
      }
      
      setEmailForOtp(data.email);
      setOtpSent(true);
      toast({ title: "OTP Sent", description: "Please check your email for the verification code." });
    } catch (err) {
      toast({
        title: "Login failed",
        description: "Please check your credentials and try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpValue || otpValue.length < 6) return;
    
    setIsLoading(true);
    try {
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: emailForOtp, otp: otpValue })
      });
      
      if (!res.ok) {
        throw new Error("Invalid OTP");
      }
      
      const data = await res.json();
      
      if (loginType === "admin" && data.user.role !== "admin") {
        toast({
          title: "Access Denied",
          description: "This account does not have administrator privileges.",
          variant: "destructive",
        });
        return;
      }

      toast({ title: t("welcomeBack") || "Welcome back!", description: "Successfully logged in." });
      
      // Store auth data in context
      login(data.token, data.user);

      const searchParams = new URLSearchParams(window.location.search);
      const redirectUrl = searchParams.get("redirect");

      if (redirectUrl) {
        setLocation(redirectUrl);
      } else if (data.user.role === "admin") {
        setLocation("/");
      } else {
        setLocation("/");
      }
    } catch (err) {
      toast({
        title: "Verification failed",
        description: "Invalid or expired OTP. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-3.5rem)] flex items-center justify-center bg-slate-950 p-4 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-1/4 -left-20 w-80 h-80 bg-primary/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 -right-20 w-80 h-80 bg-cyan-500/10 rounded-full blur-[100px] pointer-events-none" />

      <div className="w-full max-w-md space-y-8 relative z-10">
        <div className="text-center">
          <div className="inline-flex p-3 rounded-2xl bg-primary/10 mb-4 border border-primary/20">
            <Zap className="h-8 w-8 text-primary fill-primary" />
          </div>
          <h1 className="text-3xl font-black text-white tracking-tight uppercase">
            ChargePoint<span className="text-primary"> India</span>
          </h1>
          <p className="text-slate-400 mt-2 text-sm font-medium uppercase tracking-widest">Secure Access Gateway</p>
        </div>

        <Tabs defaultValue="customer" className="w-full">
          <TabsList className="grid w-full grid-cols-2 bg-slate-900 border border-slate-800 p-1 rounded-sm">
            <TabsTrigger value="customer" className="data-[state=active]:bg-primary data-[state=active]:text-white flex items-center gap-2 rounded-sm transition-all py-2">
              <User className="h-4 w-4" /> Customer
            </TabsTrigger>
            <TabsTrigger value="admin" className="data-[state=active]:bg-slate-800 data-[state=active]:text-primary flex items-center gap-2 rounded-sm transition-all py-2">
              <ShieldCheck className="h-4 w-4" /> Admin
            </TabsTrigger>
          </TabsList>

          <div className="mt-6 bg-slate-900 border border-slate-800 p-8 rounded-sm shadow-2xl backdrop-blur-md">
            {otpSent ? (
              <div className="space-y-6">
                <div className="space-y-1 mb-6 text-center">
                  <h2 className="text-xl font-bold text-white">Enter OTP</h2>
                  <p className="text-xs text-slate-400">We sent a 6-digit code to {emailForOtp}</p>
                </div>
                <form onSubmit={handleVerifyOtp} className="space-y-5">
                  <div>
                    <label className="text-slate-300 text-sm font-medium mb-2 block text-center">Verification Code</label>
                    <Input 
                      className="bg-slate-950 border-slate-800 text-white text-center tracking-[0.5em] text-2xl h-14 rounded-sm" 
                      placeholder="••••••" 
                      maxLength={6}
                      value={otpValue}
                      onChange={(e) => setOtpValue(e.target.value.replace(/\D/g, ''))}
                    />
                  </div>
                  <Button 
                    type="submit" 
                    className="w-full h-11 font-bold text-base mt-4 transition-all rounded-sm bg-primary hover:bg-primary/90"
                    disabled={isLoading || otpValue.length < 6}
                  >
                    {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : "Verify & Login"}
                  </Button>
                  <Button 
                    type="button" 
                    variant="ghost" 
                    className="w-full text-slate-400 hover:text-white"
                    onClick={() => setOtpSent(false)}
                  >
                    Back to Login
                  </Button>
                </form>
              </div>
            ) : (
              <>
                <TabsContent value="customer" className="mt-0 space-y-6">
                  <div className="space-y-1 mb-6">
                    <h2 className="text-xl font-bold text-white">Customer Login</h2>
                    <p className="text-xs text-slate-400">Access your bookings and charging history</p>
                  </div>
                  <LoginForm form={form} onSubmit={(data) => onSubmit(data, "customer")} isLoading={isLoading} />
                </TabsContent>

                <TabsContent value="admin" className="mt-0 space-y-6">
                  <div className="space-y-1 mb-6">
                    <h2 className="text-xl font-bold text-white">Admin Control</h2>
                    <p className="text-xs text-slate-400">Platform management and analytics</p>
                  </div>
                  <LoginForm form={form} onSubmit={(data) => onSubmit(data, "admin")} isLoading={isLoading} isAdmin />
                </TabsContent>
              </>
            )}
          </div>
        </Tabs>

        <p className="text-center text-slate-500 text-sm">
          {t("noAccount")}{" "}
          <Link href="/register">
            <span className="text-primary font-bold hover:underline cursor-pointer">
              {t("registerNow")}
            </span>
          </Link>
        </p>

        {/* Demo hint */}
        <p className="text-center text-xs text-muted-foreground mt-4">
          Demo: use any email & password to explore
        </p>
      </div>
    </div>
  );
}

function LoginForm({ form, onSubmit, isLoading, isAdmin }: { form: any, onSubmit: (data: FormData) => void, isLoading: boolean, isAdmin?: boolean }) {
  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-slate-300">{isAdmin ? "Admin Email" : "Email Address"}</FormLabel>
              <FormControl>
                <Input 
                  className="bg-slate-950 border-slate-800 text-white placeholder:text-slate-600 focus:ring-primary focus:border-primary h-11 rounded-sm" 
                  placeholder={isAdmin ? "admin@chargepoint.in" : "name@example.com"} 
                  {...field} 
                />
              </FormControl>
              <FormMessage className="text-rose-500" />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-slate-300">{isAdmin ? "Security Key" : "Password"}</FormLabel>
              <FormControl>
                <Input 
                  type="password" 
                  className="bg-slate-950 border-slate-800 text-white placeholder:text-slate-600 focus:ring-primary focus:border-primary h-11 rounded-sm" 
                  placeholder="••••••••" 
                  {...field} 
                />
              </FormControl>
              <FormMessage className="text-rose-500" />
            </FormItem>
          )}
        />
        <Button 
          type="submit" 
          className={`w-full h-11 font-bold text-base mt-4 transition-all rounded-sm ${isAdmin ? 'bg-slate-800 hover:bg-slate-700 text-primary border border-primary/20' : 'bg-primary hover:bg-primary/90'}`}
          disabled={isLoading}
        >
          {isLoading ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : (
            isAdmin ? "Authenticate" : "Sign In"
          )}
        </Button>
      </form>
    </Form>
  );
}
