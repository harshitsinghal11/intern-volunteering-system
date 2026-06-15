'use server';

import { supabaseAdmin } from "@/src/lib/supabase/admin";
import { getCurrentDbUser } from "@/src/lib/auth";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function submitApplication(formData: FormData) {
  const user = await getCurrentDbUser();
  
  if (!user) {
    throw new Error("You must be logged in to apply.");
  }

  // 1. Extract the file
  const file = formData.get("resume") as File;
  if (!file || file.size === 0) {
    throw new Error("Resume file is required.");
  }

  // 2. Upload the Resume to Supabase Storage
  const fileExt = file.name.split('.').pop();
  const fileName = `${user.id}-${Date.now()}.${fileExt}`;

  const { error: uploadError } = await supabaseAdmin.storage
    .from('resumes')
    .upload(fileName, file);

  if (uploadError) {
    console.error("Upload error:", uploadError);
    throw new Error("Failed to upload resume. Please try again.");
  }

  // 3. Get the Public URL of the uploaded resume
  const { data: { publicUrl } } = supabaseAdmin.storage
    .from('resumes')
    .getPublicUrl(fileName);

  // 4. Format skills string into an array (as required by your DB schema)
  const skillsString = formData.get("skills") as string;
  const skillsArray = skillsString.split(',').map(skill => skill.trim());

  // 5. Insert the application into the database
  const { error: dbError } = await supabaseAdmin
    .from('volunteer_applications')
    .insert({
      user_id: user.id,
      full_name: formData.get("full_name") as string,
      email: user.email,
      phone: formData.get("phone") as string,
      city: formData.get("city") as string,
      state: formData.get("state") as string,
      college: formData.get("college") as string,
      course: formData.get("course") as string,
      skills: skillsArray,
      resume_url: publicUrl,
      motivation: formData.get("motivation") as string,
      status: 'pending'
    });

  if (dbError) {
    console.error("Database error:", dbError);
    throw new Error("Failed to save application data.");
  }

  // 6. Revalidate the dashboard and redirect
  revalidatePath('/dashboard');
  redirect('/dashboard');
}