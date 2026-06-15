import { getCurrentDbUser } from "@/src/lib/auth";
import { redirect } from "next/navigation";
import { supabaseAdmin } from "@/src/lib/supabase/admin";
import ApplicationForm from "@/src/components/forms/application-form";
import { auth } from "@clerk/nextjs/server";

export default async function ApplyPage() {
  // 1. Ask Clerk if the user is logged in
  const { userId, redirectToSignIn } = await auth();

  // 2. If no Clerk user, send them to Clerk's official sign-in page
  if (!userId) {
    return redirectToSignIn();
  }

  // 3. Otherwise, get our database user
  const user = await getCurrentDbUser();

  // 4. Protect the route and prevent double applications
  if (user?.id) {
    const { data: existingApp } = await supabaseAdmin
      .from('volunteer_applications')
      .select('id')
      .eq('user_id', user.id)
      .single();

    if (existingApp) {
      redirect("/dashboard");
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-3xl mx-auto bg-white p-8 rounded-xl shadow-md border border-gray-200">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Volunteer Application</h1>
        <p className="text-gray-600 mb-8">Fill out the form below to join the NayePankh team. All fields marked with * are required.</p>

        {/* Render our Client Component Form */}
        <ApplicationForm userEmail={user.email} />
      </div>
    </div>
  );
}