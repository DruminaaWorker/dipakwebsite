import { z } from "zod";
import { TitledSchema } from "./schema";

const titled = (rows: [string, string][]) =>
  z.array(TitledSchema).parse(rows.map(([title, desc]) => ({ title, desc })));

// Home "Capabilities" list.
export const capabilities = titled([
  ["Full-stack development", "Complete products, from schema to interface."],
  ["Frontend engineering", "Fast, accessible interfaces in React and Next.js."],
  ["Backend architecture", "REST APIs and services with Node.js and Express."],
  ["Database design", "PostgreSQL schemas built around real workflows."],
  ["Product development", "From first idea to a shipped, maintained product."],
  [
    "Security-minded development",
    "Secure defaults, input validation and OWASP basics in every build.",
  ],
]);

export const capabilitiesMarquee =
  "Full-stack · Frontend · Backend · Databases · Product · Security ·";

// Contact "Services" grid.
export const services = titled([
  ["Web apps", "CRMs, booking systems and internal tools, built end to end."],
  ["Mobile apps", "Android apps in React Native, like Druminaa and Money Manager."],
  ["Dashboards & ERP", "Admin panels and internal tools that replace spreadsheets."],
  ["Backend & APIs", "Node.js, Express and PostgreSQL, with security in mind."],
]);

export const projectTypes = ["Web app", "Mobile app", "Dashboard / ERP", "Backend / API", "Other"];

export const budgets = ["Under ₹50k", "₹50k – ₹1.5L", "₹1.5L – ₹5L", "₹5L+", "Not sure yet"];
