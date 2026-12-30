import type { Metadata } from "next";
import { TrackForm } from "@/components/TrackForm";

export const metadata: Metadata = { title: "Where is my order? | PaperTrail" };

export default function TrackPage() {
  return (
    <main className="narrow">
      <h1>Where is my order?</h1>
      <p>Enter the reference from your confirmation and the email you ordered with.</p>
      <TrackForm />
    </main>
  );
}
