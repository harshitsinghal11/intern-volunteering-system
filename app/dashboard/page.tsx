import { getCurrentDbUser } from "@/src/lib/auth";
import Link from "next/link";
import { supabaseAdmin } from "@/src/lib/supabase/admin";

export default async function VolunteerDashboardPage() {
  const user = await getCurrentDbUser();

  // Fetch the user's application from the database
  const { data: application } = await supabaseAdmin
    .from('volunteer_applications')
    .select('*')
    .eq('user_id', user?.id)
    .single();

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Volunteer Dashboard</h1>
          <p className="text-gray-600">Welcome, {user?.name || 'Volunteer'}!</p>
        </header>

        <div className="bg-white p-8 rounded-lg shadow-sm border border-gray-200">
          {!application ? (
            <div className="text-center py-10">
              <h2 className="text-xl font-semibold text-gray-800 mb-2">You haven't applied yet</h2>
              <p className="text-gray-500 mb-6">Submit your application to start volunteering with NayePankh.</p>
              <Link 
                href="/apply" 
                className="px-6 py-3 bg-blue-600 text-white rounded-md font-medium hover:bg-blue-700 transition"
              >
                Start Application
              </Link>
            </div>
          ) : (
            <div>
              <h2 className="text-xl font-semibold text-gray-800 mb-4">Application Status</h2>
              <div className="flex items-center space-x-4 mb-6">
                <span className="px-4 py-2 rounded-full text-sm font-medium capitalize bg-yellow-100 text-yellow-800">
                  {application.status}
                </span>
                <span className="text-gray-500 text-sm">Submitted on {new Date(application.created_at).toLocaleDateString()}</span>
              </div>
              <div className="border-t pt-4">
                <p className="text-gray-600">We are currently reviewing your application. You will see updates here once an admin processes your details.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}