const official = "dispatch.city.example";
export function parseLink(raw) {
  let x = raw.trim();
  if (!x || /[\s\\\u0000-\u001f]/u.test(x) || x.length > 4096) return null;
  if (!/^https?:\/\//i.test(x)) {
    if (!/^[^:/?#@]+\.[^:/?#@]+(?::\d+)?(?:[/?#]|$)/.test(x)) return null;
    x = "https://" + x;
  }
  try {
    let u = new URL(x);
    if (!/^https?:\/\/[^/]/i.test(x) || !u.hostname) return null;
    return u;
  } catch {
    return null;
  }
}
export function analyze(text, mode) {
  let notes = new Map(),
    links = [],
    message = mode === 1 || mode === 2;
  function flag(title, why, urgent = false) {
    notes.set(title, { title, why, urgent });
  }
  if (!text.trim()) return { error: "Add something to inspect first." };
  if (message) {
    const from = text.match(/^from:.*?@([\w.-]+)/im)?.[1],
      reply = text.match(/^reply-to:.*?@([\w.-]+)/im)?.[1];
    if (from && reply && from.toLowerCase() !== reply.toLowerCase())
      flag(
        "Reply address differs",
        "Replies go to a different domain from the sender. Confirm the sender separately.",
      );
    if (
      /\b(send|share|reply|provide|enter|confirm|give|tell|verify|forward)\b.{0,55}\b(otp|password|pin|code|passcode|bank details|card number|recovery phrase)\b/i.test(
        text.replace(
          /\b(?:never|do not|don't) (send|share|give|tell|forward|reply)[^.?!\n]*/gi,
          "",
        ),
      )
    )
      flag(
        "Private information requested",
        "Keep passwords and one-time codes private. Never send them in a reply.",
        true,
      );
    if (
      /\b(urgent|immediately|today only|within \d+|suspended|act now|final warning|expires? today)\b/i.test(
        text,
      )
    )
      flag(
        "Pressure to act",
        "A short deadline can discourage you from checking the request.",
      );
    if (
      /\b(pay|payment|fee|wire transfer|gift card|crypto|unpaid|refund)\b/i.test(
        text,
      )
    )
      flag(
        "Money involved",
        "Confirm unexpected charges or transfers in the official app.",
      );
    if (/\b(won|lottery|claim your prize|free gift)\b/i.test(text))
      flag(
        "Unexpected reward",
        "Check the offer independently before giving any details.",
      );
    if (/\.(exe|scr|js|iso|docm|xlsm|zip)\b/i.test(text))
      flag(
        "Possible risky attachment",
        "Do not open unexpected files. Only the filename was checked.",
      );
    links = [
      ...new Set(
        (
          text.match(
            /https?:\/\/[^\s<>"']+|(?<![@\w.-])(?:[a-z\d-]+\.)+[a-z]{2,63}(?:\/[^\s<>"']*)?/gi,
          ) || []
        ).map((v) => v.replace(/[.,;!)\]]+$/, "")),
      ),
    ];
    if (links.length > 12)
      flag("Partial review", "Only the first 12 unique links were checked.");
  } else links = [text];
  let urls = [];
  for (let raw of links.slice(0, 12)) {
    const u = parseLink(raw);
    if (!u) {
      if (!message)
        return {
          error:
            mode === 3
              ? "This QR payload is not a supported web address. Nothing was opened."
              : "Enter a domain or full HTTP or HTTPS address without spaces.",
        };
      flag("Unreadable link", "One or more links could not be parsed.");
      continue;
    }
    urls.push(u);
    let host = u.hostname.replace(/\.$/, "");
    if (u.username || u.password)
      flag(
        "Misleading address",
        "The text before @ is user information. The destination is " +
          host +
          ".",
        true,
      );
    if (host.startsWith(official + "."))
      flag(
        "Extra domain ending",
        "The extra ending puts this link outside the fictional dispatch host.",
        true,
      );
    if (
      host !== official &&
      host.replace(/1/g, "i").replace(/0/g, "o").replace(/5/g, "s") === official
    )
      flag(
        "Lookalike spelling",
        "A digit replaces a letter in the fictional dispatch name.",
        true,
      );
    if (/(^|\.)xn--/.test(host))
      flag(
        "Internationalized name",
        "Check the spelling carefully. Characters from different alphabets can look alike.",
      );
    if (/^\d+\.\d+\.\d+\.\d+$/.test(host) || host.startsWith("["))
      flag("Numeric host", "Confirm the IP address with a trusted source.");
    if (!host.includes(".") && !host.startsWith("["))
      flag("Single-label host", "This may refer to a private network.");
    if (u.protocol === "http:")
      flag(
        "Unencrypted HTTP",
        "Avoid entering private information over this connection.",
      );
    if (u.port)
      flag("Custom port", "Check that port " + u.port + " is expected.");
    if (
      /^(bit\.ly|t\.co|tinyurl\.com|is\.gd|goo\.gl|ow\.ly|buff\.ly)$/.test(host)
    )
      flag(
        "Shortened link",
        "The final destination is hidden. Ask for the full address.",
      );
    if (
      u.searchParams.size &&
      [...u.searchParams.values()].some((x) => /^https?:\/\//i.test(x))
    )
      flag(
        "Embedded address",
        "Another web address appears in the query. The link may redirect.",
      );
  }
  let list = [...notes.values()],
    level =
      list.some((x) => x.urgent) || list.length >= 3 ? 2 : list.length ? 1 : 0;
  return {
    list,
    level,
    urls,
    match:
      urls.length === 1 && urls[0].hostname.replace(/\.$/, "") === official,
  };
}
export function blocked(u) {
  if (!u) return "";
  if (u.username || u.password || u.search || u.hash)
    return "Links with credentials, queries or fragments stay local.";
  const host = u.hostname.replace(/\.$/, "");
  if (
    !host.includes(".") ||
    /^\d+\.\d+\.\d+\.\d+$/.test(host) ||
    host.startsWith("[") ||
    /(^|\.)(local|localhost|internal|example|test|invalid|lan|home|arpa)$/.test(
      host,
    )
  )
    return "Local, numeric and example addresses stay on this device.";
  return "";
}
export function verdict(result, web) {
  const hit = result?.hit === true,
    clear = result?.hit === false,
    warnings = result?.list?.length || 0;
  const level = hit || result?.level === 2 ? 2 : warnings ? 1 : clear ? 3 : 0;
  const title = hit
    ? "Potential threat detected"
    : warnings
      ? web
        ? "Suspicious website"
        : "Suspicious message"
      : clear
        ? "No known threats detected"
        : web
          ? "Verification unavailable"
          : "No obvious warning signs";
  return { hit, clear, warnings, level, title };
}
