// A password unlocks a local save, never a server account.
const bytes = new TextEncoder();
const pack = (b: ArrayBuffer) =>
  btoa(String.fromCharCode(...new Uint8Array(b)));
const unpack = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const unavailable =
  "Local saves are unavailable. Open the downloaded file in Chrome or Edge with storage enabled, or play as guest.";
const temporary = new Map<string, string>();
export const persistent = (() => {
  try {
    const key = "sky:probe:" + crypto.randomUUID();
    localStorage.setItem(key, "ok");
    const ok = localStorage.getItem(key) === "ok";
    localStorage.removeItem(key);
    return ok;
  } catch {
    return false;
  }
})();
function read(slot: string) {
  return persistent
    ? localStorage.getItem(slot)
    : (temporary.get(slot) ?? null);
}
export async function unlock(name: string, password: string, create: boolean) {
  const slot = "sky4:" + name.toLowerCase();
  let record: string | null;
  try {
    record = read(slot);
  } catch {
    throw Error(unavailable);
  }
  if (!crypto.subtle) throw Error(unavailable);
  if (create && record)
    throw Error("This nickname already has a save. Choose Log in.");
  if (
    create &&
    ([...password.normalize("NFC")].length < 15 ||
      password.trim().length < 15 ||
      new Set(password).size < 5)
  )
    throw Error(
      "Use a longer, more varied game passphrase with at least 15 characters.",
    );
  if (!create && !record)
    throw Error(
      "No local profile with this nickname here. Sign up first in this file and browser.",
    );
  const failure =
    "Could not unlock this save. Check your nickname and passphrase, or sign up in this browser first.";
  const invalid = () => {
    throw Error(failure);
  };
  const [storedSalt, iv, cipher] = (record || "").split(".");
  const salt =
    storedSalt || pack(crypto.getRandomValues(new Uint8Array(16)).buffer);
  const material = await crypto.subtle.importKey(
    "raw",
    bytes.encode(password.normalize("NFC")),
    "PBKDF2",
    false,
    ["deriveKey"],
  );
  const key = await crypto.subtle.deriveKey(
    { name: "PBKDF2", iterations: 600000, hash: "SHA-256", salt: unpack(salt) },
    material,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
  const params = { name: "AES-GCM", additionalData: bytes.encode(slot) };
  async function save(stars: number) {
    const nonce = crypto.getRandomValues(new Uint8Array(12));
    const payload = await crypto.subtle.encrypt(
      { ...params, iv: nonce },
      key,
      bytes.encode(JSON.stringify({ name, stars })),
    );
    try {
      if (read(slot) !== record) throw Error();
      const value = [salt, pack(nonce.buffer), pack(payload)].join(".");
      if (persistent) localStorage.setItem(slot, value);
      else temporary.set(slot, value);
      record = value;
    } catch {
      throw Error(unavailable);
    }
  }
  if (create) {
    await save(0);
    return { name, stars: 0, save };
  }
  if (!record) return invalid();
  try {
    const text = await crypto.subtle.decrypt(
      { ...params, iv: unpack(iv) },
      key,
      unpack(cipher),
    );
    const player = JSON.parse(new TextDecoder().decode(text));
    return { name: String(player.name), stars: Number(player.stars), save };
  } catch {
    return invalid();
  }
}
