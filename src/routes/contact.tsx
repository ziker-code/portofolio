import { type FormEvent, useState } from "react";
import { contact, site } from "~/content/site";
import { pageMeta, titleFor } from "~/ui/meta";
import { PageTitle, rise } from "~/ui/parts";

export const meta = () => pageMeta({ title: titleFor("kontak"), description: contact.lead });

type Errors = Partial<Record<"name" | "email" | "message", string>>;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(f: FormData): Errors {
  const e: Errors = {};
  if (!String(f.get("name") ?? "").trim()) e.name = "nama wajib diisi";
  const email = String(f.get("email") ?? "").trim();
  if (!email) e.email = "email wajib diisi";
  else if (!EMAIL_RE.test(email)) e.email = "format email belum benar";
  if (!String(f.get("message") ?? "").trim()) e.message = "pesan wajib diisi";
  return e;
}

export default function Contact() {
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState("");

  const onSubmit = (ev: FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    const data = new FormData(ev.currentTarget);
    // field jebakan: manusia tidak melihatnya, bot biasanya mengisinya
    if (String(data.get("website") ?? "")) return;
    const e = validate(data);
    setErrors(e);
    if (Object.keys(e).length) {
      setStatus("periksa lagi isian yang ditandai.");
      return;
    }
    // Tahap 6: kirim ke layanan form gratis (Web3Forms/Formspree)
    setStatus(`form belum tersambung ke email. sementara, kirim langsung ke ${site.email}.`);
  };

  const field = (name: keyof Errors) => ({
    name,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `${name}-err` : undefined,
  });

  return (
    <>
      <PageTitle lead={contact.lead}>{contact.title}</PageTitle>
      <form className="form r" style={rise(2)} onSubmit={onSubmit} noValidate>
        <label>
          nama
          <input {...field("name")} autoComplete="name" required />
          {errors.name && (
            <span id="name-err" className="err">
              {errors.name}
            </span>
          )}
        </label>
        <label>
          email
          <input {...field("email")} type="email" autoComplete="email" required />
          {errors.email && (
            <span id="email-err" className="err">
              {errors.email}
            </span>
          )}
        </label>
        <label>
          pesan
          <textarea {...field("message")} required />
          {errors.message && (
            <span id="message-err" className="err">
              {errors.message}
            </span>
          )}
        </label>
        <label className="hp" aria-hidden>
          website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
        <button className="send" type="submit">
          kirim pesan
        </button>
        <p className="out" role="status">
          {status}
        </p>
      </form>
      <div className="lnk r" style={rise(3)}>
        <a href={`mailto:${site.email}`}>{site.email}</a>
        {site.socials.map((s) => (
          <a key={s.href} href={s.href} target="_blank" rel="noreferrer">
            {s.label} ↗
          </a>
        ))}
      </div>
    </>
  );
}
