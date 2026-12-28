import { z } from "zod";

export const PROJECT_TYPES = [
  "Wedding photography & film",
  "Promotional video",
  "Concert coverage",
  "Event coverage",
  "Fashion & portraits",
  "Music video or creative film",
  "Something else",
] as const;

export const enquirySchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(120),
  email: z.string().trim().max(254).pipe(z.email("Please enter a valid email address")),
  phone: z
    .string()
    .trim()
    .max(30)
    .refine(
      (v) => v === "" || v.replace(/\D/g, "").length >= 7,
      "Please enter a full phone number",
    ),
  projectType: z.enum(PROJECT_TYPES, { error: "Please choose a project type" }),
  eventDate: z.union([z.literal(""), z.iso.date()]),
  message: z.string().trim().min(10, "Please add a few details about your project").max(4000),
  website: z.string().max(200),
});

export type EnquiryInput = z.input<typeof enquirySchema>;
