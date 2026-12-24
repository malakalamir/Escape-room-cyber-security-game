import p0 from "./portraits/p0.webp";
import p1 from "./portraits/p1.webp";
import p2 from "./portraits/p2.webp";
import p3 from "./portraits/p3.webp";
import p4 from "./portraits/p4.webp";
import p5 from "./portraits/p5.webp";
import p6 from "./portraits/p6.webp";
import p7 from "./portraits/p7.webp";
import p8 from "./portraits/p8.webp";
import p9 from "./portraits/p9.webp";
import p10 from "./portraits/p10.webp";
import p11 from "./portraits/p11.webp";
import p12 from "./portraits/p12.webp";
import p13 from "./portraits/p13.webp";
import p14 from "./portraits/p14.webp";
export const cast = [
  {
    name: "Batman",
    power: "Stealth in the Shadows",
    abilities: ["Gadget Mastery", "Martial Arts"],
    line: "Who is Mary Jane! The city needs me.",
  },
  {
    name: "Wolverine",
    power: "Claws",
    abilities: ["Regeneration", "Enhanced Senses"],
    line: "I'm the best there is at what I do, but what I do best isn't very nice. Sorry kiddo, I can't help you.",
  },
  {
    name: "Loki",
    power: "Manipulation of Time",
    abilities: ["Illusions", "Shape-shifting"],
    line: "I am burdened with glorious purpose. I won't put myself in saving trash I don't know.",
  },
  {
    name: "Flash",
    power: "Super Speed",
    abilities: ["Time Travel", "Vortex Creation"],
    line: "My name is Barry Allen, and I'm the fastest man alive. But not fast enough to figure what is this universe.",
  },
  {
    name: "Superman",
    power: "Flight",
    abilities: ["Super Strength", "Heat Vision"],
    line: "Look, up in the sky! It's a bird! It's a plane! It's Superman! Not my mission saving Mary Jane.",
  },
  {
    name: "Wonder Woman",
    power: "Lasso of Truth",
    abilities: ["Divine Wisdom", "Combat Skills"],
    line: "I am Diana of Themyscira, daughter of Hippolyta, and in the name of all that is good, your wrath upon this world is over. But sorry, you aren't my villain.",
  },
  {
    name: "Iron Man",
    power: "Powered Armor",
    abilities: ["Genius-level Intellect", "Flight"],
    line: "If you're nothing without this suit, then you shouldn't have it. I'm the wrong hero for this mission.",
  },
  {
    name: "Captain America",
    power: "Superhuman Strength",
    abilities: ["Enhanced Reflexes", "Shield Mastery"],
    line: "I can do this all day. But not today, MJ is not part of this mission.",
  },
  {
    name: "Spiderman",
    power: "Wall-crawling",
    abilities: ["Spider-Sense", "Web-shooting"],
    line: "With great power comes great responsibility. I'll save you, MJ!",
  },
  {
    name: "Doctor Strange",
    power: "Mystic Arts",
    abilities: ["Magic Spells", "Dimensional Travel"],
    line: "Mr. Stark, it feels like... I'm meant for something more than this.",
  },
];
export const portraits = [
  p0,
  p1,
  p2,
  p3,
  p4,
  p5,
  p6,
  p7,
  p8,
  p9,
  p10,
  p11,
  p12,
  p13,
  p14,
];
export const canRescue = (index: number) => cast[index].name === "Spiderman";
