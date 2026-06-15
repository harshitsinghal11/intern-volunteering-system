import { getCurrentDbUser } from "@/src/lib/auth";
import { supabaseAdmin } from "@/src/lib/supabase/admin";
import { redirect } from "next/navigation";
import AdminView from "@/src/components/dashboard/admin-view";

export default async function AdminDashboardPage() {
  const adminUser = await getCurrentDbUser();

  // Route Guard / Bouncer Protection
  if (!adminUser || adminUser.role !== 'admin') {
    redirect('/dashboard');
  }

  // Fetch all user applications from Supabase
  const { data: applications } = await supabaseAdmin
    .from('volunteer_applications')
    .select('*')
    .order('created_at', { ascending: false });

  return (
    <AdminView 
      initialApplications={applications || []} 
      adminName={adminUser.name || "Admin"} 
    />
  );
}