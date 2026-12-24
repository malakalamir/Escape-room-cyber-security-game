export const lessons = [
  [
    "A message asks for your login code in the next five minutes.",
    ["Reply with the code", "Open the official app separately"],
    1,
    "Keep one-time codes private, even when the sender sounds urgent.",
  ],
  [
    "A friend sends a surprise prize link.",
    ["Call your friend first", "Claim it before it expires"],
    0,
    "Confirm the message through a separate channel. A familiar account could be compromised.",
  ],
  [
    "Which address belongs to the fictional rescue team?",
    ["d1spatch.city.example", "dispatch.city.example"],
    1,
    "The first spelling substitutes the number 1 for the letter i.",
  ],
  [
    "Which host receives this request? https://dispatch.city.example@divert.example/help",
    ["divert.example", "dispatch.city.example"],
    0,
    "Read the hostname after @. The prefix is user information.",
  ],
  [
    "A parking meter has a QR sticker over the printed payment instructions.",
    ["Pay through the sticker", "Check the operator’s official app"],
    1,
    "A replacement sticker could redirect payments. Verify the operator independently.",
  ],
  [
    "An email has a familiar sender name but a different Reply-To domain.",
    ["Verify by calling a known number", "Reply to ask if it’s genuine"],
    0,
    "A reply could go straight to the other domain.",
  ],
  [
    "Your scanner found no warning signs. What can you conclude?",
    ["The site is verified", "The checks found no clues"],
    1,
    "Clean results cannot prove who controls the website.",
  ],
  [
    "A supplier emails new bank details from the usual account.",
    ["Confirm with an established contact", "Trust the email history"],
    0,
    "A genuine mailbox can be compromised. Verify payment changes independently.",
  ],
  [
    "A secure HTTPS link ends in dispatch.city.example.alert.example. Is it the dispatch host?",
    ["Yes, it has HTTPS", "No, the ending is different"],
    1,
    "HTTPS protects the connection to that host. It does not establish who you intended to visit.",
  ],
];
export const tiers = ["Beginner", "Intermediate", "Advanced"],
  badges = ["First responder", "Link detective", "Case closer"];
