import { describe, expect, it, vi } from "vitest";
import { MESSAGE_MAX, sendContact, validateContact } from "./contactForm";

const ok = { name: "Budi", email: "budi@contoh.com", message: "halo" };

describe("validasi form kontak", () => {
  it("isian lengkap lolos", () => {
    expect(validateContact(ok)).toEqual({});
  });
  it("wajib isi dan format email", () => {
    expect(validateContact({ name: " ", email: "", message: "" })).toEqual({
      name: "please enter your name",
      email: "please enter your email",
      message: "please write a message",
    });
    expect(validateContact({ ...ok, email: "budi@" }).email).toBe("that email doesn't look right");
  });
  it("pesan terlalu panjang ditolak", () => {
    expect(validateContact({ ...ok, message: "a".repeat(MESSAGE_MAX + 1) }).message).toMatch(
      /under/,
    );
  });
});

describe("kirim form kontak", () => {
  const response = (status: number, body: unknown) =>
    Promise.resolve(new Response(JSON.stringify(body), { status }));

  it("tanpa access key: tidak memanggil jaringan", async () => {
    const f = vi.fn();
    expect(await sendContact(ok, "", f)).toEqual({ ok: false, reason: "not-configured" });
    expect(f).not.toHaveBeenCalled();
  });

  it("sukses bila Web3Forms membalas success", async () => {
    const f = vi.fn(() => response(200, { success: true }));
    expect(await sendContact(ok, "key", f as unknown as typeof fetch)).toEqual({ ok: true });
    const body = JSON.parse(
      (f.mock.calls[0] as unknown as [string, RequestInit])[1].body as string,
    );
    expect(body).toMatchObject({ access_key: "key", name: "Budi", email: "budi@contoh.com" });
  });

  it("gagal bila server menolak atau jaringan putus", async () => {
    const rejected = vi.fn(() => response(429, { success: false }));
    expect(await sendContact(ok, "key", rejected as unknown as typeof fetch)).toEqual({
      ok: false,
      reason: "failed",
    });
    const offline = vi.fn(() => Promise.reject(new TypeError("offline")));
    expect(await sendContact(ok, "key", offline as unknown as typeof fetch)).toEqual({
      ok: false,
      reason: "failed",
    });
  });
});
