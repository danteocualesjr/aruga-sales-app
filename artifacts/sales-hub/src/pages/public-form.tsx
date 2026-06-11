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

export default function PublicForm() {
  const [submitted, setSubmitted] = useState(false);
  const createLead = useCreateLead();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      nationality: "",
      budgetRange: undefined,
      unitType: undefined,
      timeframe: undefined,
    },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    createLead.mutate({ data: values }, {
      onSuccess: () => setSubmitted(true),
    });
  }

  if (submitted) {
    return (
      <div className="min-h-[100dvh] flex items-center justify-center bg-[#0e0c09] text-white p-6">
        <div className="max-w-md w-full text-center space-y-6">
          <div className="w-16 h-16 border border-[#C9A84C]/40 rounded-full flex items-center justify-center mx-auto">
            <svg className="w-7 h-7 text-[#C9A84C]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <div className="space-y-1">
            <p className="text-[#C9A84C] text-xs tracking-[0.25em] uppercase font-medium">Inquiry Received</p>
            <h1 className="font-serif text-4xl font-semibold tracking-tight text-white mt-3">Thank You</h1>
          </div>
          <p className="text-white/50 leading-relaxed text-sm">
            Your interest in Aruga Resort and Residences has been received.<br />
            A dedicated sales associate will be in touch shortly.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] flex flex-col md:flex-row">
      {/* Left — form panel */}
      <div className="w-full md:w-[52%] bg-[#0e0c09] flex flex-col justify-center px-8 py-14 md:px-16 md:py-20">
        <div className="max-w-[440px] w-full mx-auto space-y-10">

          {/* Brand */}
          <div className="space-y-3">
            <div className="flex items-center gap-3 mb-6">
              <span className="block w-6 h-px bg-[#C9A84C]" />
              <span className="text-[#C9A84C] text-xs tracking-[0.25em] uppercase font-medium">Rockwell Land</span>
            </div>
            <h1 className="font-serif text-[#C9A84C] text-5xl md:text-6xl font-semibold tracking-wide leading-none">Aruga</h1>
            <p className="text-white/60 text-base font-light tracking-wider">Resort &amp; Residences · Mactan, Cebu</p>
            <p className="text-white/40 text-sm leading-relaxed pt-1">
              Experience beachfront luxury at its finest. Register your interest to receive exclusive details and priority access.
            </p>
          </div>

          {/* Divider */}
          <div className="w-full h-px bg-white/10" />

          {/* Form */}
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-white/50 text-xs tracking-[0.15em] uppercase">Full Name</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Juan Dela Cruz"
                        {...field}
                        className="bg-white/5 border-white/10 text-white placeholder:text-white/20 focus:border-[#C9A84C]/60 focus:bg-white/8 rounded-none h-11 transition-colors"
                      />
                    </FormControl>
                    <FormMessage className="text-red-400 text-xs" />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-white/50 text-xs tracking-[0.15em] uppercase">Email</FormLabel>
                      <FormControl>
                        <Input
                          type="email"
                          placeholder="juan@example.com"
                          {...field}
                          className="bg-white/5 border-white/10 text-white placeholder:text-white/20 focus:border-[#C9A84C]/60 rounded-none h-11 transition-colors"
                        />
                      </FormControl>
                      <FormMessage className="text-red-400 text-xs" />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-white/50 text-xs tracking-[0.15em] uppercase">Phone</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="+63 900 000 0000"
                          {...field}
                          className="bg-white/5 border-white/10 text-white placeholder:text-white/20 focus:border-[#C9A84C]/60 rounded-none h-11 transition-colors"
                        />
                      </FormControl>
                      <FormMessage className="text-red-400 text-xs" />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="nationality"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-white/50 text-xs tracking-[0.15em] uppercase">Nationality</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="e.g. Filipino, Singaporean, British"
                        {...field}
                        className="bg-white/5 border-white/10 text-white placeholder:text-white/20 focus:border-[#C9A84C]/60 rounded-none h-11 transition-colors"
                      />
                    </FormControl>
                    <FormMessage className="text-red-400 text-xs" />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="unitType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-white/50 text-xs tracking-[0.15em] uppercase">Unit of Interest</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger className="bg-white/5 border-white/10 text-white rounded-none h-11 focus:border-[#C9A84C]/60 transition-colors [&>span]:text-white/40 data-[placeholder]:text-white/40">
                          <SelectValue placeholder="Select unit type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent className="bg-[#1a1612] border-white/10 text-white">
                        {Object.entries(UNIT_TYPE_LABELS).map(([val, label]) => (
                          <SelectItem key={val} value={val} className="focus:bg-white/10 focus:text-white">{label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage className="text-red-400 text-xs" />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="budgetRange"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-white/50 text-xs tracking-[0.15em] uppercase">Budget</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="bg-white/5 border-white/10 text-white rounded-none h-11 focus:border-[#C9A84C]/60 transition-colors">
                            <SelectValue placeholder="Select budget" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className="bg-[#1a1612] border-white/10 text-white">
                          {Object.entries(BUDGET_LABELS).map(([val, label]) => (
                            <SelectItem key={val} value={val} className="focus:bg-white/10 focus:text-white">{label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage className="text-red-400 text-xs" />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="timeframe"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-white/50 text-xs tracking-[0.15em] uppercase">Timeline</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="bg-white/5 border-white/10 text-white rounded-none h-11 focus:border-[#C9A84C]/60 transition-colors">
                            <SelectValue placeholder="Select timeline" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className="bg-[#1a1612] border-white/10 text-white">
                          {Object.entries(TIMEFRAME_LABELS).map(([val, label]) => (
                            <SelectItem key={val} value={val} className="focus:bg-white/10 focus:text-white">{label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage className="text-red-400 text-xs" />
                    </FormItem>
                  )}
                />
              </div>

              <div className="pt-2">
                <Button
                  type="submit"
                  disabled={createLead.isPending}
                  className="w-full h-12 bg-[#C9A84C] hover:bg-[#b8963e] text-[#0e0c09] font-medium text-sm tracking-[0.2em] uppercase rounded-none transition-colors"
                >
                  {createLead.isPending ? "Submitting…" : "Register Interest"}
                </Button>
              </div>

              <p className="text-white/25 text-xs text-center leading-relaxed">
                By submitting, you agree to be contacted by Rockwell Land's sales team regarding Aruga Resort &amp; Residences.
              </p>
            </form>
          </Form>
        </div>
      </div>

      {/* Right — image panel */}
      <div
        className="hidden md:block md:w-[48%] relative"
        style={{
          backgroundImage: "url('https://images.unsplash.com/photo-1540541338287-41700207dee6?q=95&w=2400&auto=format&fit=crop')",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-[#0e0c09]/60 via-transparent to-transparent" />
        <div className="absolute bottom-10 left-10 right-10">
          <p className="text-white/70 text-xs tracking-[0.2em] uppercase mb-2">Mactan, Cebu · Philippines</p>
          <p className="text-white font-serif text-2xl leading-snug">Where the sea meets<br />elevated living.</p>
        </div>
      </div>
    </div>
  );
}
