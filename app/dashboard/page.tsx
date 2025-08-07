// app/dashboard/page.tsx
"use client";
import Navigation from "../shared/Navigation";

export default function UserDashboard() {
  return (
    <div className="min-h-screen bg-gray-100">
      <Navigation />

      <div className="container mx-auto py-8 px-4">
        <h1 className="text-3xl font-bold mb-6">User Dashboard</h1>

        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4">
            Welcome to Your Dashboard
          </h2>
          <p className="text-gray-600">
            This is the regular user dashboard. You can access user-specific
            features here.
          </p>

          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
              <h3 className="font-medium text-blue-700">Your Profile</h3>
              <p className="text-sm text-blue-600 mt-1">
                View and edit your profile information
              </p>
            </div>

            <div className="bg-green-50 p-4 rounded-lg border border-green-200">
              <h3 className="font-medium text-green-700">Your Activity</h3>
              <p className="text-sm text-green-600 mt-1">
                View your recent activity and stats
              </p>
            </div>

            <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
              <h3 className="font-medium text-purple-700">Settings</h3>
              <p className="text-sm text-purple-600 mt-1">
                Manage your account settings
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
