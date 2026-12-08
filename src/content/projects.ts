import { ProjectsSchema } from "./schema";

export const projects = ProjectsSchema.parse([
  {
    slug: "loan-crm",
    name: "Loan Management CRM",
    category: "Fintech · Web app",
    type: "web",
    year: "2024",
    role: "Full-stack developer",
    stack: ["Node.js", "Express", "PostgreSQL", "React"],
    featured: true,
    kind: "Client project",
    status: "Delivered",
    desc: "A CRM that tracks loans, borrowers, EMIs and collections for a finance company.",
    overview:
      "A finance company in Ahmedabad was running its loan book on spreadsheets and phone calls. I designed and built a web CRM that covers the full loan cycle, from application to the final EMI.",
    problem:
      "Loan records lived in separate spreadsheets, so nobody had one reliable view of who owed what, and when.",
    goals: [
      "One source of truth for every loan and borrower.",
      "Automatic EMI schedules and due-date reminders.",
      "Role-based access for admins, agents and accountants.",
    ],
    approach:
      "I started by sitting with the team and mapping how a loan moves through the office. The interface follows that flow screen by screen, and the database mirrors it table by table.",
    design:
      "Dense tables, quick filters and keyboard-friendly forms for people who use it all day.",
    dev: "A REST API in Node.js and Express over PostgreSQL, with a React front end and JWT authentication.",
    arch: [
      ["Client", "React SPA"],
      ["API", "Node.js + Express"],
      ["Auth", "JWT · role-based"],
      ["Database", "PostgreSQL"],
      ["Jobs", "EMI reminders"],
    ],
    features: [
      ["Loan lifecycle", "Application, approval, disbursal and closure in one flow."],
      ["EMI engine", "Schedules generated automatically, with penalties for late payments."],
      ["Collections", "Daily due lists for field agents."],
      ["Reports", "Outstanding, collected and overdue amounts by date range."],
    ],
    challenges: [
      ["Messy legacy data", "Imported years of spreadsheets with validation and manual review."],
      ["Interest rules", "Different loan types needed different calculation rules."],
    ],
    results: "The team now runs the whole loan cycle from one dashboard instead of spreadsheets.",
    resList: [
      "Spreadsheets retired for day-to-day work",
      "Due-date reminders sent automatically",
      "Every role sees only what it needs",
    ],
  },
  {
    slug: "hair-ahmedabad",
    name: "Hair Ahmedabad",
    category: "Salon CRM · Web app",
    type: "web",
    year: "2025",
    role: "Full-stack developer",
    stack: ["React", "Node.js", "Express", "PostgreSQL"],
    featured: true,
    kind: "Client project",
    status: "Delivered",
    desc: "A salon management app for appointments, staff schedules and client history.",
    overview:
      "Hair Ahmedabad needed to move bookings off paper and WhatsApp. I built a web app the front desk and stylists use every day.",
    problem: "Double bookings, lost client notes and no clear view of each stylist’s day.",
    goals: [
      "Simple booking for the front desk.",
      "A clear daily schedule for every stylist.",
      "Client history and preferences in one place.",
    ],
    approach:
      "I designed around the front desk: the most common tasks take one or two clicks, and the calendar is always one tap away.",
    design: "A calendar-first layout with large touch targets for the salon tablet.",
    dev: "React front end, Node.js and Express API, PostgreSQL for bookings and clients.",
    arch: [
      ["Client", "React · tablet-first"],
      ["API", "Node.js + Express"],
      ["Database", "PostgreSQL"],
      ["Notifications", "Booking confirmations"],
      ["Hosting", "Cloud VPS"],
    ],
    features: [
      ["Booking calendar", "Day and week views for every stylist."],
      ["Client profiles", "History, notes and preferences."],
      ["Staff schedules", "Shifts, breaks and leave."],
      ["Services & pricing", "A service menu with durations and prices."],
    ],
    challenges: [
      ["Overlapping slots", "Prevented double bookings at the database level."],
      ["Tablet use", "Layouts tuned for touch at the front desk."],
    ],
    results: "Bookings, staff schedules and client history now live in one app.",
    resList: [
      "No more paper booking book",
      "Each stylist sees their own day",
      "Client notes available at every visit",
    ],
  },
  {
    slug: "freelancer-dashboard",
    name: "Freelancer Dashboard",
    category: "Mini ERP · Internal tool",
    type: "internal",
    year: "2026",
    role: "Founder & developer",
    stack: ["Next.js", "Node.js", "PostgreSQL"],
    featured: true,
    kind: "Personal product",
    status: "In progress",
    desc: "A mini ERP I’m building to run my own freelance work: clients, projects, invoices and time.",
    overview:
      "As my freelance work grew, I was juggling notes, sheets and invoice templates. I’m building one tool that handles all of it.",
    problem: "Client details, project status, time and invoices were spread across too many tools.",
    goals: [
      "Track every client and project in one place.",
      "Log time and turn it into invoices.",
      "See income and pending payments at a glance.",
    ],
    approach:
      "I’m building it in small modules and using each one in my own work before starting the next.",
    design: "A calm, keyboard-first interface with a command bar.",
    dev: "Next.js App Router, server actions and PostgreSQL.",
    arch: [
      ["Client", "Next.js App Router"],
      ["Server", "Server actions + API routes"],
      ["Database", "PostgreSQL"],
      ["Auth", "Session-based"],
      ["Files", "Invoice PDFs"],
    ],
    features: [
      ["Clients & projects", "Contacts, scope and status."],
      ["Time tracking", "Timers linked to projects."],
      ["Invoices", "Generated from logged time."],
      ["Overview", "Income, pending and overdue at a glance."],
    ],
    challenges: [
      ["Scope", "Keeping a personal tool small and useful."],
      ["Data model", "One schema that fits very different projects."],
    ],
    results: "In progress. I already use the client and project modules every day.",
    resList: [
      "Client and project modules in daily use",
      "Invoices module in development",
      "Time tracking next",
    ],
  },
  {
    slug: "druminaa",
    name: "Druminaa",
    category: "Video player · Mobile app",
    type: "mobile",
    year: "2024",
    role: "Founder & developer",
    stack: ["React Native", "ExoPlayer", "Android"],
    featured: false,
    desc: "My video player app for Android, designed and released under the Druminaa name.",
    overview:
      "Druminaa is a lightweight video player focused on speed and simple, one-handed controls.",
    problem: "Many video players are heavy, full of ads and hard to use with one hand.",
    goals: [
      "Fast start-up and smooth playback.",
      "Gesture controls for one-handed use.",
      "A clean library view of local videos.",
    ],
    approach:
      "I built the playback core first, then designed the gestures around how people actually hold a phone.",
    design: "A dark, minimal interface with large gesture areas.",
    dev: "React Native with a native ExoPlayer module for playback.",
    arch: [
      ["App", "React Native"],
      ["Playback", "ExoPlayer module"],
      ["Storage", "Local media library"],
      ["Release", "Google Play"],
    ],
    features: [
      ["Gesture controls", "Swipe for volume, brightness and seek."],
      ["Library", "Folders and recent videos."],
      ["Formats", "Wide format support through ExoPlayer."],
      ["Resume", "Continues where you stopped."],
    ],
    challenges: [
      ["Native bridge", "Connecting ExoPlayer to React Native cleanly."],
      ["Performance", "Keeping large libraries quick to load."],
    ],
    results: "Designed, built and released by me as a solo product.",
    resList: ["Released on Android", "Built and maintained solo", "Gesture-first playback"],
  },
  {
    slug: "money-manager",
    name: "Money Manager",
    category: "Personal finance · Mobile app",
    type: "mobile",
    year: "2025",
    role: "Founder & developer",
    stack: ["React Native", "SQLite", "Android"],
    featured: false,
    desc: "A personal finance app for tracking income, spending and budgets.",
    overview:
      "Money Manager is a simple, offline-first app for people who want to know where their money goes.",
    problem:
      "Most finance apps ask for bank access and too many details before they become useful.",
    goals: [
      "Add an expense in seconds.",
      "A clear monthly view by category.",
      "Works fully offline.",
    ],
    approach: "Quick entry came first. Everything else was designed around a two-tap expense.",
    design: "Large numbers, simple categories and one clear monthly chart.",
    dev: "React Native with SQLite for private, on-device storage.",
    arch: [
      ["App", "React Native"],
      ["Storage", "SQLite on device"],
      ["Backup", "Local export"],
      ["Release", "Google Play"],
    ],
    features: [
      ["Quick add", "Two taps to log an expense."],
      ["Categories", "Custom categories for your spending."],
      ["Budgets", "Monthly limits per category."],
      ["Reports", "Monthly and yearly summaries."],
    ],
    challenges: [
      ["Offline data", "Safe local storage and export."],
      ["Simplicity", "Saying no to features that slowed entry down."],
    ],
    results: "Released on Android as a private, offline-first finance app.",
    resList: ["Fully offline", "No bank access needed", "Released on Android"],
  },
]);

export const featuredProjects = projects.filter((p) => p.featured);

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);

// Wraps around: the last project points back to the first, as in v5.
export const getNextProject = (slug: string) =>
  projects[(projects.findIndex((p) => p.slug === slug) + 1) % projects.length];
