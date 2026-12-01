import type { MetaArgs } from "react-router";
import { type FormEvent, useState } from "react";
import { contact, site } from "~/content/site";
import { type ContactErrors, sendContact, validateContact } from "~/lib/contactForm";
import { useWorld } from "~/store/useWorld";
import { pageMeta, titleFor } from "~/ui/meta";
import { PageTitle, rise } from "~/ui/parts";

export const meta = ({ location }: MetaArgs) =>
  pageMeta({ title: titleFor("kontak"), description: contact.lead, path: location.pathname });

type Errors = ContactErrors;
type State = "idle" | "sending" | "sent" | "failed";

export default function Contact() {
  const [errors, setErrors] = useState<Errors>({});
  const [state, setState] = useState<State>("idle");
  const [status, setStatus] = useState("");

  const onSubmit = async (ev: FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    if (state === "sending") return;
    const form = ev.currentTarget;
    const data = new FormData(form);
    // field jebakan: manusia tidak melihatnya, bot biasanya mengisinya
    if (String(data.get("website") ?? "")) return;
    const fields = {
      name: String(data.get("name") ?? ""),
      email: String(data.get("email") ?? ""),
      message: String(data.get("message") ?? ""),
    };
    const e = validateContact(fields);
    setErrors(e);
    if (Object.keys(e).length) {
      setStatus("periksa lagi isian yang ditandai.");
      return;
    }
    setState("sending");
    setStatus("sedang mengirim…");
    const res = await sendContact(fields, site.formAccessKey);
    if (res.ok) {
      setState("sent");
      setStatus("terkirim! terima kasih, aku akan membalas lewat email.");
      form.reset();
      // lengan robot di kejauhan melambai sebagai konfirmasi
      useWorld.getState().requestWave();
    } else {
      setState("failed");
      setStatus(
        res.reason === "not-configured"
          ? `form belum tersambung. kirim langsung ke ${site.email} ya.`
          : `pesan gagal terkirim. coba lagi, atau kirim langsung ke ${site.email}.`,
      );
    }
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
          <textarea {...field("message")} required maxLength={5000} />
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
        <button className="send" type="submit" disabled={state === "sending"}>
          {state === "sending" ? "mengirim…" : "kirim pesan"}
        </button>
        <p className={`out out-${state}`} role="status">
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
