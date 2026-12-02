import { supabase } from "./supabase";

/** Public forms call SECURITY DEFINER functions, so the anon key can never read what visitors send. */
async function call(name: string, args: Record<string, unknown>) {
  if (!supabase) throw new Error("The website is not connected to its backend yet.");
  const { data, error } = await supabase.rpc(name, args);
  if (error) throw new Error(error.message);
  return (data ?? {}) as Record<string, any>;
}

export type EventRegistration = { name: string; email: string };

export type ApplicationInput = {
  name: string;
  email: string;
  studentCode?: string;
  phone?: string;
  faculty: string;
  year: string;
  preferences: string[];
  experience: string;
  motivation: string;
};

export type MessageInput = { name: string; email: string; topic: string; message: string };

export const registerForEvent = (slug: string, input: EventRegistration) =>
  call("register_for_event", { p_slug: slug, p_name: input.name, p_email: input.email });

export const submitApplication = (input: ApplicationInput) =>
  call("submit_application", {
    p_name: input.name,
    p_email: input.email,
    p_student_code: input.studentCode ?? null,
    p_phone: input.phone ?? null,
    p_faculty: input.faculty,
    p_year: input.year,
    p_preferences: input.preferences,
    p_experience: input.experience,
    p_motivation: input.motivation,
  });

export const sendMessage = (input: MessageInput) =>
  call("send_message", { p_name: input.name, p_email: input.email, p_topic: input.topic, p_message: input.message });
