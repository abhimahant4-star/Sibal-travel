"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CircleCheck, Loader2 } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import type { z } from "zod";
import { api, RequestError } from "@/lib/client";
import type { LeadSource } from "@/lib/constants";
import { leadSchema } from "@/lib/validations";
import { Field, invalid } from "./field";

type Input = z.input<typeof leadSchema>;

export function ContactForm({ source }: { source: LeadSource }) {
  const [done, setDone] = useState(false);
  const [formError, setFormError] = useState("");
  const { register, handleSubmit, reset, setError, formState: { errors, isSubmitting } } = useForm<Input, unknown, z.output<typeof leadSchema>>({
    resolver: zodResolver(leadSchema), mode: "onTouched", defaultValues: { name: "", phone: "", email: "", message: "", source, website: "" },
  });

  if (done)
    return (
      <div role="status" className="rounded-2xl bg-mint p-8 text-center">
        <CircleCheck className="mx-auto size-12 text-leaf" aria-hidden />
        <p className="mt-3 font-display text-xl font-bold">Your enquiry has been sent</p>
        <p className="mt-1 text-slate">We will reply on the phone number you gave.</p>
        <button type="button" className="btn btn-outline mt-5" onClick={() => { reset(); setDone(false); }}>Send another</button>
      </div>
    );

  const field = (name: keyof Input) => ({ ...register(name), id: name, className: "input", ...invalid(name, errors[name]?.message) });
  return (
    <form noValidate className="grid gap-5 sm:grid-cols-2" onSubmit={handleSubmit(async (values) => {
      setFormError("");
      try {
        await api("/api/leads", "POST", values);
        setDone(true);
      } catch (error) {
        if (error instanceof RequestError) Object.entries(error.errors).forEach(([k, message]) => setError(k as keyof Input, { message }));
        setFormError(error instanceof Error ? error.message : "Something went wrong. Please try again.");
      }
    })}>
      <Field id="name" label="Full name" error={errors.name?.message} className="sm:col-span-2"><input {...field("name")} autoComplete="name" maxLength={80} /></Field>
      <Field id="phone" label="Phone number" error={errors.phone?.message}><input type="tel" {...field("phone")} autoComplete="tel" maxLength={20} /></Field>
      <Field id="email" label="Email address" optional error={errors.email?.message}><input type="email" {...field("email")} autoComplete="email" maxLength={120} /></Field>
      <Field id="message" label="How can we help?" error={errors.message?.message} className="sm:col-span-2">
        <textarea rows={5} {...field("message")} maxLength={2000} placeholder={source === "package_enquiry" ? "Places, dates, number of people and anything else you have in mind" : undefined} />
      </Field>
      <div className="absolute -left-[9999px]" aria-hidden><label>Website<input {...register("website")} tabIndex={-1} autoComplete="off" /></label></div>
      <div className="sm:col-span-2">
        {formError && <p role="alert" className="mb-4 rounded-xl bg-danger/8 px-4 py-3 font-medium text-danger">{formError}</p>}
        <button className="btn btn-primary" disabled={isSubmitting}>{isSubmitting && <Loader2 className="size-4 animate-spin" aria-hidden />}{isSubmitting ? "Sending" : "Send enquiry"}</button>
      </div>
    </form>
  );
}
