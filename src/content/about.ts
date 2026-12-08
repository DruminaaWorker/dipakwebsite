import { z } from "zod";
import { GallerySchema, JourneySchema, TitledSchema } from "./schema";

const titled = (rows: [string, string][]) =>
  z.array(TitledSchema).parse(rows.map(([title, desc]) => ({ title, desc })));

// Word-highlight paragraphs: `keys` turn accent when lit.
export const aboutPreview = {
  text: "I’m a developer from Ahmedabad who turns ideas into working products, from the database to the last pixel.",
  keys: ["ideas", "working", "products"],
};

export const mission = {
  text: "I want to build software that is simple to use, secure by default and built to last, for the people and businesses who depend on it.",
  keys: ["simple", "secure", "last"],
};

export const vision = "Build simple, secure software that small businesses can rely on every day.";

export const journeyMarquee = "Ahmedabad → College → Clients → Products → Security →";

export const journey = z.array(JourneySchema).parse([
  {
    year: "2022",
    text: "Started Computer Engineering at Silver Oak University and wrote my first real web apps.",
  },
  {
    year: "2023",
    text: "Took on first freelance projects for local businesses and started building my own apps.",
  },
  {
    year: "2024 →",
    text: "Delivering client products, shipping Druminaa and studying web security alongside.",
  },
]);

export const beliefs = titled([
  ["Ship small, ship often", "A working version today beats a perfect one next month."],
  ["Security is part of the build", "Not a checklist added at the end."],
  ["Talk to the people who use it", "The best features came from sitting with clients."],
  ["Own the whole thing", "Database, API, interface and deployment."],
]);

export const interests = titled([
  ["Cybersecurity & CTFs", "Breaking things to learn how to protect them."],
  ["Product design", "How small details change the way an app feels."],
  ["Cricket & long drives", "Weekends away from the screen."],
]);

// Captions and aspect ratios only; images are added by the owner later.
export const gallery = z.array(GallerySchema).parse([
  { caption: "Workspace", aspect: "4 / 5" },
  { caption: "Ahmedabad", aspect: "1 / 1" },
  { caption: "Sketches", aspect: "3 / 4" },
  { caption: "Client demo", aspect: "4 / 3" },
  { caption: "Desk setup", aspect: "4 / 5" },
  { caption: "Campus", aspect: "16 / 10" },
]);
