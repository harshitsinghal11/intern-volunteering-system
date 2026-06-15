import Link from "next/link";

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 text-center p-6">
      <div className="max-w-3xl">
        <h1 className="text-5xl font-extrabold text-gray-900 mb-6">
          NayePankh Volunteer Platform
        </h1>
        <p className="text-xl text-gray-600 mb-10">
          Join us in making a difference. Apply today to become a volunteer, help us streamline our mission, and empower communities.
        </p>
        <Link 
          href="/apply" 
          className="px-8 py-4 bg-blue-600 text-white rounded-lg font-semibold text-lg hover:bg-blue-700 transition-colors shadow-md"
        >
          Apply Now
        </Link>
      </div>
    </div>
  );
}