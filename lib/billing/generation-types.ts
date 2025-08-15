/**
 * Configuration for different generation types
 */

export const GENERATION_TYPES = {
  cover_letter: { name: "Cover Letters", color: "#3b82f6" },
  resume_optimization: { name: "Resume Optimization", color: "#10b981" },
  platform_message: { name: "Platform Messages", color: "#f59e0b" },
  cold_email: { name: "Cold Emails", color: "#ef4444" },
};

export const CHART_COLORS = Object.values(GENERATION_TYPES).map(
  (type) => type.color
);

export type GenerationType = keyof typeof GENERATION_TYPES;
