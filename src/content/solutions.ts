import { z } from "zod";
import { SolutionSchema } from "./schema";

export const solutions = z
  .array(SolutionSchema)
  .length(6)
  .parse([
    {
      title: "Faster go-to-market",
      front: "Faster go-to-market for digital products, platforms, and client-facing applications",
      how: "A working first version early, then regular releases.",
      icon: "truck",
    },
    {
      title: "Legacy modernization",
      front: "Modernization of legacy UI/codebases without disrupting business continuity",
      how: "Rebuild screen by screen while the old system keeps running.",
      icon: "clock",
    },
    {
      title: "Scalable architecture",
      front: "Scalable web, mobile, and cloud-native architectures built for long-term growth",
      how: "Clean schemas and APIs that grow with you.",
      icon: "chart",
    },
    {
      title: "Reliable timelines",
      front: "Reliable delivery timelines with clear communication and transparent progress",
      how: "Clear milestones and progress updates you can see.",
      icon: "smile",
    },
    {
      title: "Cost-efficient execution",
      front:
        "Cost-efficient execution without compromising design quality, performance, or security",
      how: "One developer from database to interface, no hand-offs.",
      icon: "cash",
    },
    {
      title: "Lean delivery",
      front: "Reduced delivery friction through lean processes and modern tooling",
      how: "Small releases and modern tooling keep changes safe.",
      icon: "signpost",
    },
  ]);
