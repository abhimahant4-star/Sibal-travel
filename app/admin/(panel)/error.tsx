"use client";
import { EmptyState } from "@/components/shared/states";

export default function AdminError({ reset }: { reset: () => void }) {
  return (
    <div className="shell py-20">
      <EmptyState title="This page did not load" text="Something went wrong on our side. Please try again in a moment."><button className="btn btn-primary" onClick={reset}>Try again</button></EmptyState>
    </div>
  );
}
