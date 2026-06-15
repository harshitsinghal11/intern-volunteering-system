import { z } from "zod";

export const applicationSchema = z.object({
  full_name: z.string().min(2, "Full name is required"),
  phone: z.string().min(10, "Please enter a valid phone number"),
  city: z.string().min(2, "City is required"),
  state: z.string().min(2, "State is required"),
  college: z.string().min(2, "College/University is required"),
  course: z.string().min(2, "Course is required"),
  skills: z.string().min(2, "Please list at least one skill"),
  motivation: z.string().min(10, "Please provide a brief motivation statement"),
  // Note: We handle the file validation separately in the Server Action
});

export type ApplicationInput = z.infer<typeof applicationSchema>;