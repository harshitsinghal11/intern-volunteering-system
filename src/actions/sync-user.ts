"use server";

import { currentUser } from "@clerk/nextjs/server";
import { supabase } from "../lib/supabase/client";

export async function syncUser() {
  const user = await currentUser();

  if (!user) return;

  const { data } = await supabase
    .from("users")
    .select("*")
    .eq("clerk_id", user.id)
    .single();

  if (data) return;

  await supabase
    .from("users")
    .insert({
      clerk_id: user.id,
      email: user.emailAddresses[0].emailAddress,
      name: `${user.firstName ?? ""} ${user.lastName ?? ""}`,
      role: "volunteer",
    });
}