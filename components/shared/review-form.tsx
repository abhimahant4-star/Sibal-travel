"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CircleCheck, Loader2, Star, UserRound } from "lucide-react";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import type { z } from "zod";
import { api, RequestError } from "@/lib/client";
import { shrink } from "@/lib/upload";
import { cn } from "@/lib/utils";
import { reviewSchema } from "@/lib/validations";
import { Field, invalid } from "./field";

type Input = z.input<typeof reviewSchema>;
const WORDS = ["Poor", "Fair", "Good", "Very good", "Excellent"];

export function ReviewForm() {
  const [done, setDone] = useState(false);
  const [formError, setFormError] = useState("");
  const [hover, setHover] = useState(0);
  const { register, handleSubmit, reset, setError, setValue, control, formState: { errors, isSubmitting } } = useForm<Input, unknown, z.output<typeof reviewSchema>>({
    resolver: zodResolver(reviewSchema), mode: "onTouched", defaultValues: { name: "", location: "", phone: "", message: "", rating: 0, website: "" },
  });
  const rating = useWatch({ control, name: "rating" });
  const lit = hover || rating;
  const [photo, setPhoto] = useState<{ file: File; url: string } | null>(null);
  function pick(file?: File) {
    if (photo) URL.revokeObjectURL(photo.url);
    setPhoto(file ? { file, url: URL.createObjectURL(file) } : null);
  }

  if (done)
    return (
      <div role="status" className="rounded-2xl bg-mint p-8 text-center">
        <CircleCheck className="mx-auto size-12 text-leaf" aria-hidden />
        <p className="mt-3 font-display text-xl font-bold">Thank you for your review</p>
        <p className="mt-1 text-slate">It will appear here once our team has checked it.</p>
        <button type="button" className="btn btn-outline mt-5" onClick={() => { reset(); pick(); setDone(false); }}>Write another</button>
      </div>
    );

  const field = (name: keyof Input) => ({ ...register(name), id: name, className: "input", ...invalid(name, errors[name]?.message) });
  return (
    <form noValidate className="relative space-y-5" onSubmit={handleSubmit(async (values) => {
      setFormError("");
      try {
        const form = new FormData();
        form.set("review", JSON.stringify(values));
        if (photo) form.set("photo", await shrink(photo.file), photo.file.name);
        await api("/api/reviews", "POST", form);
        setDone(true);
      } catch (error) {
        if (error instanceof RequestError) Object.entries(error.errors).forEach(([k, message]) => setError(k as keyof Input, { message }));
        setFormError(error instanceof Error ? error.message : "Something went wrong. Please try again.");
      }
    })}>
      <fieldset aria-describedby={errors.rating ? "rating-error" : undefined}>
        <legend className="label">Your rating</legend>
        <div className="flex items-center gap-3">
          <div className="-ml-1 flex" onMouseLeave={() => setHover(0)}>
            {WORDS.map((word, i) => (
              <label key={word} onMouseEnter={() => setHover(i + 1)} className="cursor-pointer rounded-lg px-1 py-1.5 has-focus-visible:outline-3 has-focus-visible:outline-leaf">
                <input type="radio" name="rating" className="sr-only" checked={rating === i + 1} onChange={() => setValue("rating", i + 1, { shouldValidate: true, shouldDirty: true })} />
                <Star className={cn("size-8 transition-colors", i < lit ? "fill-leaf text-leaf" : "text-[#8fa096]")} strokeWidth={1.5} aria-hidden />
                <span className="sr-only">{i + 1} star{i > 0 && "s"}, {word}</span>
              </label>
            ))}
          </div>
          <span className="font-medium text-slate" aria-hidden>{lit > 0 && WORDS[lit - 1]}</span>
        </div>
        {errors.rating && <p id="rating-error" className="error">{errors.rating.message}</p>}
      </fieldset>
      <Field id="name" label="Your name" error={errors.name?.message}><input {...field("name")} autoComplete="name" maxLength={80} /></Field>
      <Field id="location" label="City" optional error={errors.location?.message}><input {...field("location")} autoComplete="address-level2" maxLength={80} /></Field>
      <Field id="message" label="Your review" error={errors.message?.message}><textarea rows={5} {...field("message")} maxLength={600} placeholder="Where did you travel, and how was the trip?" /></Field>
      <div>
        <p className="label" id="photo-label">Your photo <span className="font-normal text-slate">(optional)</span></p>
        <div className="flex items-center gap-4">
          <span className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-full bg-mint text-brand">
            {/* eslint-disable-next-line @next/next/no-img-element -- a local preview, not a served image */}
            {photo ? <img src={photo.url} alt="Your chosen photo" className="size-full object-cover" /> : <UserRound className="size-7" aria-hidden />}
          </span>
          <label className="btn btn-outline btn-sm cursor-pointer has-focus-visible:outline-3 has-focus-visible:outline-leaf">
            {photo ? "Change photo" : "Add photo"}
            <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" aria-labelledby="photo-label" className="sr-only" onChange={(e) => { if (e.target.files?.[0]) pick(e.target.files[0]); e.target.value = ""; }} />
          </label>
          {photo && <button type="button" className="tap text-sm font-semibold text-danger hover:underline" onClick={() => pick()}>Remove</button>}
        </div>
      </div>
      <Field id="phone" label="Phone number" optional error={errors.phone?.message} hint="Never shown. It helps us match your trip."><input type="tel" {...field("phone")} autoComplete="tel" maxLength={20} /></Field>
      <div className="absolute -left-[9999px]" aria-hidden><label>Website<input {...register("website")} tabIndex={-1} autoComplete="off" /></label></div>
      {formError && <p role="alert" className="rounded-xl bg-danger/8 px-4 py-3 font-medium text-danger">{formError}</p>}
      <button className="btn btn-primary w-full" disabled={isSubmitting}>{isSubmitting && <Loader2 className="size-4 animate-spin" aria-hidden />}{isSubmitting ? "Sending" : "Post review"}</button>
      <p className="text-sm text-slate">Your name, city, photo and review will be shown on this website after our team checks them.</p>
    </form>
  );
}
