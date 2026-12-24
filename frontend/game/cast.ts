const responders = [
  [
    "Mica",
    "Light",
    "Mark exits",
    "Signal aircraft",
    "I’ll mark the safe landing zone. Find a rescuer with a harness.",
  ],
  [
    "Reed",
    "Water",
    "Dive",
    "Throw a float",
    "I’m covering the canal. You need a line from above.",
  ],
  [
    "Delta",
    "Medical",
    "First aid",
    "Triage",
    "I can treat injuries once she’s down. Who has the winch?",
  ],
  [
    "Echo",
    "Radio",
    "Relay calls",
    "Track beacons",
    "I hear the team on channel three. Listen for the cable crew.",
  ],
  [
    "Cinder",
    "Fire",
    "Clear smoke",
    "Cool walls",
    "The stairs are clear of smoke. We need a specialist outside.",
  ],
  [
    "North",
    "Navigation",
    "Map routes",
    "Guide crews",
    "The roof is accessible. Send someone who works at height.",
  ],
  [
    "Dune",
    "Ground",
    "Shore up walls",
    "Brace beams",
    "I’ll secure the street below. Keep the crowd back.",
  ],
  [
    "Alto",
    "Air",
    "Fly a camera",
    "Inspect roofs",
    "My drone can see the anchor point, but it can’t lift her.",
  ],
  [
    "Kestrel",
    "Rope rescue",
    "Roof anchors",
    "Cable winch",
    "Harness locked. I’m going over the edge now!",
  ],
  [
    "Patch",
    "Power",
    "Isolate cables",
    "Restore lights",
    "Power is off at the balcony. It’s safe to attach a rescue line.",
  ],
];
export const cast = responders.map(([name, power, a, b, line]) => ({
  name,
  power,
  abilities: [a, b],
  line,
}));
export const canRescue = (index: number) => cast[index].power === "Rope rescue";
const colors = [
  "#ffcf47",
  "#49e0e9",
  "#ff857d",
  "#c7a4ff",
  "#ff935d",
  "#a5eda0",
  "#f9be84",
  "#71b3ff",
  "#59f4cf",
  "#e8f15e",
];
const icons = [
  "✦",
  "≈",
  "+",
  "⌁",
  "ϟ",
  "↑",
  "▲",
  "◎",
  "K",
  "⚡",
  "!",
  "1",
  "2",
  "3",
];
// Generate all crew emblems locally so a saved page never needs an asset server.
export const portraits = icons.map((icon, i) => {
  const color = colors[i % 10];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 144 144">
 <rect width="144" height="144" rx="16" fill="#10162e"/>
 <path d="M0 90L144 16V74L0 144Z" fill="${color}" opacity=".25"/>
 <path fill="${color}" d="M72 9L127 35V89L72 135L17 89V35Z"/>
 <path fill="#131931" d="M72 17L119 40V85L72 124L25 85V40Z"/>
 <path fill="${color}" d="M43 91L72 105L101 91L72 114Z"/>
 <text x="72" y="85" text-anchor="middle" font-family="sans-serif" font-size="58" font-weight="900" fill="${color}">${icon}</text></svg>`;
  return "data:image/svg+xml," + encodeURIComponent(svg);
});
