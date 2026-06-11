import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useCreateLead } from "@workspace/api-client-react";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BUDGET_LABELS, TIMEFRAME_LABELS, UNIT_TYPE_LABELS } from "@/lib/constants";
import { BudgetRange, Timeframe, UnitType } from "@workspace/api-client-react";

const formSchema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Valid email is required"),
  phone: z.string().min(5, "Phone number is required"),
  nationality: z.string().min(2, "Nationality is required"),
  budgetRange: z.nativeEnum(BudgetRange, { required_error: "Please select a budget range" }),
  unitType: z.nativeEnum(UnitType, { required_error: "Please select a unit type" }),
  timeframe: z.nativeEnum(Timeframe, { required_error: "Please select a timeframe" }),
});

const PHOTO_URL =
  "https://images.unsplash.com/photo-1540541338287-41700207dee6?q=80&w=2000&auto=format&fit=crop";

function LuxuryInput({ className = "", ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={`w-full bg-transparent border-0 border-b border-[hsl(40_15%_82%)] focus:border-[hsl(38_55%_46%)] focus:outline-none py-2.5 text-sm tracking-wide placeholder:text-[hsl(220_12%_62%)] transition-colors ${className}`}
    />
  );
}

export default function PublicForm() {
  const [submitted, setSubmitted] = useState(false);
  const createLead = useCreateLead();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "", email: "", phone: "", nationality: "",
      budgetRange: undefined, unitType: undefined, timeframe: undefined,
    },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    createLead.mutate({ data: values }, { onSuccess: () => setSubmitted(true) });
  }

  if (submitted) {
    return (
      <div
        className="min-h-[100dvh] flex items-center justify-center relative overflow-hidden"
        style={{ background: "hsl(222, 35%, 9%)" }}
      >
        <div
          className="absolute inset-0 bg-cover bg-center opacity-20"
          style={{ backgroundImage: `url(${PHOTO_URL})` }}
        />
        <div className="relative z-10 text-center space-y-8 px-8 max-w-lg">
          <div className="gold-rule w-24 mx-auto" />
          <div>
            <p className="text-xs tracking-[0.3em] uppercase text-[hsl(38_55%_52%)] mb-6">
              Aruga Resort & Residences
            </p>
            <h1
              className="text-5xl md:text-6xl font-light text-[hsl(40_25%_94%)] leading-tight mb-6"
              style={{ fontFamily: "var(--app-font-serif)" }}
            >
              Thank You
            </h1>
            <p className="text-[hsl(40_20%_72%)] leading-relaxed text-base tracking-wide">
              Your interest in Aruga has been received. A dedicated sales associate from our team will be in touch with you shortly.
            </p>
          </div>
          <div className="gold-rule w-24 mx-auto" />
          <p className="text-xs tracking-[0.25em] uppercase text-[hsl(40_15%_50%)]">
            A Rockwell Land Development
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] flex flex-col md:flex-row">
      {/* ── Left: Dark Luxury Brand Panel ── */}
      <div
        className="relative md:w-[45%] flex-shrink-0 min-h-[40vh] md:min-h-0 flex flex-col justify-between overflow-hidden"
        style={{ background: "hsl(222, 38%, 7%)" }}
      >
        <div
          className="absolute inset-0 bg-cover bg-center transition-opacity"
          style={{ backgroundImage: `url(${PHOTO_URL})`, opacity: 0.22 }}
        />

        {/* Gradient vignette */}
        <div className="absolute inset-0 bg-gradient-to-b from-[hsl(222,38%,7%)]/60 via-transparent to-[hsl(222,38%,7%)]/80" />

        {/* Content */}
        <div className="relative z-10 flex flex-col justify-between h-full p-10 md:p-14 min-h-[40vh] md:min-h-screen">
          {/* Top */}
          <div>
            <p className="text-xs tracking-[0.35em] uppercase text-[hsl(38_40%_60%)]">
              Rockwell Land
            </p>
          </div>

          {/* Center brand */}
          <div className="space-y-5 py-12">
            <div>
              <h1
                className="text-7xl md:text-8xl font-light text-[hsl(40_25%,94%)] leading-none tracking-tight"
                style={{ fontFamily: "var(--app-font-serif)" }}
              >
                Aruga
              </h1>
              <div className="gold-rule w-16 mt-4 mb-4" />
              <p className="text-xs tracking-[0.3em] uppercase text-[hsl(38_55%_52%)]">
                Resort & Residences
              </p>
            </div>

            <p className="text-[hsl(40_20%_68%)] text-sm leading-relaxed max-w-xs tracking-wide mt-2">
              Experience the pinnacle of beachfront living in Mactan, Cebu — where Rockwell craftsmanship meets the Philippine sea.
            </p>
          </div>

          {/* Bottom */}
          <div className="space-y-3">
            <div className="gold-rule w-10" />
            <p className="text-xs tracking-[0.25em] uppercase text-[hsl(40_15%_44%)]">
              Mactan, Cebu, Philippines
            </p>
          </div>
        </div>
      </div>

      {/* ── Right: Elegant Form Panel ── */}
      <div className="flex-1 bg-[hsl(40_25%_98%)] flex items-center justify-center py-14 px-8 md:px-16">
        <div className="w-full max-w-md space-y-10">
          {/* Header */}
          <div className="space-y-2">
            <p className="text-xs tracking-[0.3em] uppercase text-[hsl(38_55%_46%)]">
              Register Your Interest
            </p>
            <h2
              className="text-3xl text-[hsl(220_30%_12%)] font-light leading-snug"
              style={{ fontFamily: "var(--app-font-serif)" }}
            >
              Begin Your Journey
            </h2>
            <p className="text-sm text-[hsl(220_12%_48%)] leading-relaxed pt-1">
              Complete the form below to receive exclusive details and priority access.
            </p>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-7">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem className="space-y-1.5">
                    <FormLabel className="text-[10px] tracking-[0.25em] uppercase text-[hsl(220_12%_48%)]">
                      Full Name
                    </FormLabel>
                    <FormControl>
                      <LuxuryInput placeholder="Juan Dela Cruz" {...field} />
                    </FormControl>
                    <FormMessage className="text-xs" />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem className="space-y-1.5">
                      <FormLabel className="text-[10px] tracking-[0.25em] uppercase text-[hsl(220_12%_48%)]">
                        Email
                      </FormLabel>
                      <FormControl>
                        <LuxuryInput type="email" placeholder="you@example.com" {...field} />
                      </FormControl>
                      <FormMessage className="text-xs" />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem className="space-y-1.5">
                      <FormLabel className="text-[10px] tracking-[0.25em] uppercase text-[hsl(220_12%_48%)]">
                        Phone
                      </FormLabel>
                      <FormControl>
                        <LuxuryInput placeholder="+63 900 000 0000" {...field} />
                      </FormControl>
                      <FormMessage className="text-xs" />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="nationality"
                render={({ field }) => (
                  <FormItem className="space-y-1.5">
                    <FormLabel className="text-[10px] tracking-[0.25em] uppercase text-[hsl(220_12%_48%)]">
                      Nationality
                    </FormLabel>
                    <FormControl>
                      <LuxuryInput placeholder="Filipino" {...field} />
                    </FormControl>
                    <FormMessage className="text-xs" />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="unitType"
                render={({ field }) => (
                  <FormItem className="space-y-1.5">
                    <FormLabel className="text-[10px] tracking-[0.25em] uppercase text-[hsl(220_12%_48%)]">
                      Unit of Interest
                    </FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger className="bg-transparent border-0 border-b border-[hsl(40_15%_82%)] rounded-none px-0 text-sm tracking-wide focus:border-[hsl(38_55%_46%)] focus:ring-0">
                          <SelectValue placeholder="Select unit type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {Object.entries(UNIT_TYPE_LABELS).map(([val, label]) => (
                          <SelectItem key={val} value={val}>{label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage className="text-xs" />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="budgetRange"
                  render={({ field }) => (
                    <FormItem className="space-y-1.5">
                      <FormLabel className="text-[10px] tracking-[0.25em] uppercase text-[hsl(220_12%_48%)]">
                        Budget Range
                      </FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="bg-transparent border-0 border-b border-[hsl(40_15%_82%)] rounded-none px-0 text-sm focus:border-[hsl(38_55%_46%)] focus:ring-0">
                            <SelectValue placeholder="Select budget" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {Object.entries(BUDGET_LABELS).map(([val, label]) => (
                            <SelectItem key={val} value={val}>{label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage className="text-xs" />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="timeframe"
                  render={({ field }) => (
                    <FormItem className="space-y-1.5">
                      <FormLabel className="text-[10px] tracking-[0.25em] uppercase text-[hsl(220_12%_48%)]">
                        Timeline
                      </FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="bg-transparent border-0 border-b border-[hsl(40_15%_82%)] rounded-none px-0 text-sm focus:border-[hsl(38_55%_46%)] focus:ring-0">
                            <SelectValue placeholder="Select timeline" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {Object.entries(TIMEFRAME_LABELS).map(([val, label]) => (
                            <SelectItem key={val} value={val}>{label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage className="text-xs" />
                    </FormItem>
                  )}
                />
              </div>

              <div className="pt-2">
                <Button
                  type="submit"
                  disabled={createLead.isPending}
                  className="w-full h-12 text-xs tracking-[0.25em] uppercase font-medium rounded-none"
                  style={{
                    background: "hsl(222, 35%, 9%)",
                    color: "hsl(38, 55%, 52%)",
                    border: "none",
                  }}
                >
                  {createLead.isPending ? "Submitting…" : "Submit Inquiry"}
                </Button>
                <p className="text-center text-[10px] tracking-[0.2em] uppercase text-[hsl(220_12%_62%)] mt-4">
                  A Rockwell Land Development
                </p>
              </div>
            </form>
          </Form>
        </div>
      </div>
    </div>
  );
}
