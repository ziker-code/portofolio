/** Validasi dan pengiriman form kontak ke Web3Forms (layanan form gratis, tanpa backend). */

export type ContactFields = { name: string; email: string; message: string };
export type ContactErrors = Partial<Record<keyof ContactFields, string>>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const MESSAGE_MAX = 5000;

export function validateContact(f: ContactFields): ContactErrors {
  const e: ContactErrors = {};
  if (!f.name.trim()) e.name = "nama wajib diisi";
  if (!f.email.trim()) e.email = "email wajib diisi";
  else if (!EMAIL_RE.test(f.email.trim())) e.email = "format email belum benar";
  if (!f.message.trim()) e.message = "pesan wajib diisi";
  else if (f.message.length > MESSAGE_MAX) e.message = `pesan maksimal ${MESSAGE_MAX} karakter`;
  return e;
}

export type SendResult = { ok: true } | { ok: false; reason: "not-configured" | "failed" };

/**
 * Kirim pesan. `fetchImpl` bisa diganti saat tes. Gagal jaringan, kuota habis, atau
 * key salah semuanya menjadi { ok: false, reason: "failed" }.
 */
export async function sendContact(
  fields: ContactFields,
  accessKey: string,
  fetchImpl: typeof fetch = fetch,
): Promise<SendResult> {
  if (!accessKey) return { ok: false, reason: "not-configured" };
  try {
    const res = await fetchImpl("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        access_key: accessKey,
        subject: `Pesan baru dari portofolio: ${fields.name.trim()}`,
        from_name: "portofolio ziker",
        name: fields.name.trim(),
        email: fields.email.trim(),
        message: fields.message.trim(),
      }),
    });
    const json = (await res.json().catch(() => ({}))) as { success?: boolean };
    return res.ok && json.success ? { ok: true } : { ok: false, reason: "failed" };
  } catch {
    return { ok: false, reason: "failed" };
  }
}
