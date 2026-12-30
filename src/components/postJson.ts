export type PostResult<T> = { ok: true; data: T } | { ok: false; error: string };

export async function postJson<T>(url: string, body: unknown): Promise<PostResult<T>> {
  const failed = { ok: false, error: "Something went wrong. Please try again." } as const;
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await response.json();
    if (response.ok) return { ok: true, data };
    return data.error ? { ok: false, error: data.error } : failed;
  } catch {
    return failed;
  }
}
