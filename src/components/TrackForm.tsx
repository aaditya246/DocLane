"use client";

import { useState, type FormEvent } from "react";
import type { CustomerView } from "@/domain/customerView";
import { postJson, type PostResult } from "./postJson";

export function TrackForm() {
  const [result, setResult] = useState<PostResult<CustomerView> | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setResult(await postJson<CustomerView>("/api/track", Object.fromEntries(form)));
    setBusy(false);
  }

  return (
    <>
      <form className="track" onSubmit={submit}>
        <label>
          Order reference
          <input name="reference" placeholder="PT-1234" required />
        </label>
        <label>
          Email
          <input name="email" type="email" autoComplete="email" required />
        </label>
        <button disabled={busy}>Check my order</button>
      </form>
      {result && !result.ok && <p role="alert">{result.error}</p>}
      {result?.ok && <Status view={result.data} />}
    </>
  );
}

function Status({ view }: { view: CustomerView }) {
  return (
    <section aria-live="polite">
      <p className="muted">
        {view.service}, order {view.reference}
      </p>
      <h2>{view.headline}</h2>
      <p>{view.detail}</p>
      <p>{view.timing}</p>
      <ol className="steps">
        {view.steps.map((step) => (
          <li key={step.label} className={step.state.replace(" ", "-")}>
            {step.label} <span className="muted">({step.state})</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
