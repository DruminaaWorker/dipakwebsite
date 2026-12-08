import { z } from "zod";
import {
  ChapterSchema,
  CvEntrySchema,
  EducationSchema,
  GroupSchema,
  TimelineSchema,
} from "./schema";

const groups = (rows: [string, string][]) =>
  z.array(GroupSchema).parse(rows.map(([group, items]) => ({ group, items })));

export const chapters = z.array(ChapterSchema).parse([
  {
    role: "Freelance Developer",
    org: "Independent · Ahmedabad · 2024 — Now",
    points: [
      "Building client products end to end, from database to interface.",
      "Delivered a Loan Management CRM for a finance company.",
      "Delivered a salon management app for Hair Ahmedabad.",
    ],
  },
  {
    role: "Druminaa product development",
    org: "Own products · Ahmedabad · 2023 — Now",
    points: [
      "Designed and built Druminaa, a video player app for Android.",
      "Built Money Manager, an offline-first finance app.",
      "Handle design, development, releases and updates myself.",
    ],
  },
  {
    role: "Cybersecurity learning",
    org: "Self-directed · Ongoing",
    points: [
      "Studying web application security and cybersecurity.",
      "Working through PortSwigger Web Security Academy labs.",
      "Practising on TryHackMe rooms and small CTFs.",
    ],
  },
]);

export const education = EducationSchema.parse({
  years: "2022 — 2026",
  title: "B.Tech, Computer Engineering",
  desc: "Silver Oak University, Ahmedabad. Focus on databases, web development and networks. Final-year project: Freelancer Dashboard.",
});

// Experience "Skills & tools" and About "Toolkit".
export const toolkit = groups([
  ["Backend", "Node.js · Express · REST APIs · PostgreSQL"],
  ["Frontend", "React · Next.js · Tailwind CSS · GSAP"],
  ["Mobile", "React Native · SQLite · ExoPlayer"],
  ["Security", "OWASP Top 10 · Burp Suite · PortSwigger labs · TryHackMe"],
  ["Tools", "Git · Linux · Figma · VS Code"],
  ["Languages", "English · Hindi · Gujarati · Marathi"],
]);

export const timeline = z.array(TimelineSchema).parse(
  (
    [
      ["2022", ["Started B.Tech Computer Engineering at Silver Oak University."]],
      ["2023", ["First freelance websites for local businesses.", "Started building Druminaa."]],
      ["2024", ["Delivered the Loan Management CRM.", "Released the Druminaa video player."]],
      ["2025", ["Built the Hair Ahmedabad salon app.", "Released Money Manager."]],
      ["2026", ["Building the Freelancer Dashboard.", "Graduating in Computer Engineering."]],
    ] as const
  ).map(([year, items]) => ({ year, items: [...items] })),
);

// Résumé page.
export const cvExperience = z.array(CvEntrySchema).parse([
  {
    date: "2024 — Now",
    role: "Freelance Software Developer",
    org: "Independent · Ahmedabad",
    points: [
      "Build client products end to end: database, API, interface and deployment.",
      "Delivered a Loan Management CRM for a finance company.",
      "Delivered a salon management web app for Hair Ahmedabad.",
    ],
  },
  {
    date: "2023 — Now",
    role: "Founder & Developer, Druminaa",
    org: "Own products · Ahmedabad",
    points: [
      "Designed and built Druminaa, a video player app for Android.",
      "Built Money Manager, an offline-first personal finance app.",
      "Building the Freelancer Dashboard, a mini ERP for my own work.",
    ],
  },
]);

export const cvSkills = groups([
  ["Backend", "Node.js · Express · REST APIs · PostgreSQL"],
  ["Frontend", "React · Next.js · Tailwind CSS · GSAP"],
  ["Mobile", "React Native · SQLite · ExoPlayer"],
  ["Security", "OWASP Top 10 · Burp Suite"],
  ["Tools", "Git · Linux · Figma"],
]);

export const cvSecurity = [
  "Studying web application security and cybersecurity.",
  "Working through PortSwigger Web Security Academy labs.",
  "Practising on TryHackMe rooms and small CTFs.",
];

export const languages = "English · Hindi · Gujarati · Marathi";
