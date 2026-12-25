import { Bell, CalendarClock, History, Sun } from "lucide-react";

export const MODULES = [
  { path: "/planner", label: "Planner", icon: CalendarClock, text: "Set your limit and get today's usage plan.", ready: true },
  { path: "/alerts", label: "Alerts", icon: Bell, text: "Find the appliances that use the most.", ready: false },
  { path: "/history", label: "History", icon: History, text: "Look back at past months.", ready: false },
  { path: "/solar", label: "Solar", icon: Sun, text: "Plan solar and wiring paths.", ready: false },
];
