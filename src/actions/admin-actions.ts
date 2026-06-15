'use server';

import { supabaseAdmin } from "@/src/lib/supabase/admin";
import { getCurrentDbUser } from "@/src/lib/auth";
import { revalidatePath } from "next/cache";

export async function updateApplicationStatus(applicationId: string, newStatus: 'approved' | 'rejected') {
  const adminUser = await getCurrentDbUser();
  
  // Extra security check to ensure only admins can run this action
  if (!adminUser || adminUser.role !== 'admin') {
    throw new Error("Unauthorized action");
  }

  // Update the status in the database
  const { error } = await supabaseAdmin
    .from('volunteer_applications')
    .update({ status: newStatus, updated_at: new Date().toISOString() })
    .eq('id', applicationId);

  if (error) {
    console.error("Error updating status:", error);
    throw new Error("Failed to update application status");
  }

  // Tell Next.js to refresh the admin page to show the new data
  revalidatePath('/admin');
}