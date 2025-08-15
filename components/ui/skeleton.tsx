import { cn } from "@/lib/utils";

function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={cn("bg-accent animate-pulse rounded-md", className)}
      {...props}
    />
  );
}

// Dashboard Page Skeleton
function DashboardSkeleton() {
  return (
    <main className="min-h-screen p-6 md:p-12">
      <div className="max-w-6xl mx-auto">
        {/* Header Skeleton */}
        <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
          <div>
            <Skeleton className="h-8 w-64 mb-2" />
            <Skeleton className="h-4 w-96" />
          </div>
          <div className="flex gap-3">
            <Skeleton className="h-10 w-20" />
            <Skeleton className="h-10 w-32" />
          </div>
        </header>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Applications List Skeleton */}
          <div className="lg:col-span-1 bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <Skeleton className="h-6 w-40 mb-4" />
            <div className="space-y-2 max-h-[500px] overflow-y-auto pr-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="p-4 rounded-lg border border-gray-100">
                  <Skeleton className="h-5 w-full mb-2" />
                  <div className="flex items-center gap-2 mb-2">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-4 w-16" />
                  </div>
                  <div className="flex items-center justify-between">
                    <Skeleton className="h-3 w-20" />
                    <div className="flex gap-1">
                      <Skeleton className="w-2 h-2 rounded-full" />
                      <Skeleton className="w-2 h-2 rounded-full" />
                      <Skeleton className="w-2 h-2 rounded-full" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Details Panel Skeleton */}
          <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <div className="text-center py-24 text-gray-500 bg-gray-50 rounded-lg border border-gray-100">
              <Skeleton className="h-6 w-64 mx-auto mb-2" />
              <Skeleton className="h-4 w-48 mx-auto" />
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

// Profile Page Skeleton
function ProfileSkeleton() {
  return (
    <main className="min-h-screen p-6 md:p-12 bg-gray-50/50 dark:bg-gray-900/50">
      <div className="max-w-4xl mx-auto">
        {/* Header Skeleton */}
        <header className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-8">
          <Skeleton className="h-8 w-48" />
          <div className="flex gap-3">
            <Skeleton className="h-10 w-24" />
            <Skeleton className="h-10 w-32" />
          </div>
        </header>

        {/* User Card Skeleton */}
        <div className="mb-8 border-0 shadow-sm bg-white/50 dark:bg-gray-800/50 p-6 rounded-lg">
          <div className="flex items-center gap-4">
            <Skeleton className="w-16 h-16 rounded-full" />
            <div>
              <Skeleton className="h-6 w-32 mb-1" />
              <Skeleton className="h-4 w-48" />
            </div>
          </div>
        </div>

        {/* Tabs Skeleton */}
        <div className="w-full">
          <div className="grid w-full grid-cols-2 mb-6">
            <Skeleton className="h-10 rounded-r-none" />
            <Skeleton className="h-10 rounded-l-none" />
          </div>

          {/* Tab Content Skeleton */}
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <div className="flex justify-between items-center mb-4">
                <Skeleton className="h-6 w-32" />
                <div className="flex gap-2">
                  <Skeleton className="h-8 w-20" />
                  <Skeleton className="h-8 w-16" />
                  <Skeleton className="h-8 w-16" />
                </div>
              </div>
              <Skeleton className="h-96 w-full" />
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

// Resume Tailor Page Skeleton
function ResumeTailorSkeleton() {
  return (
    <main className="min-h-screen p-6 md:p-12 bg-gray-50">
      <div className="max-w-4xl mx-auto">
        {/* Header Skeleton */}
        <header className="flex justify-between items-center mb-8">
          <div className="flex items-center gap-2">
            <Skeleton className="h-10 w-10" />
            <Skeleton className="h-8 w-48" />
          </div>
        </header>

        {/* Main Content Card */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          {/* Tabs Skeleton */}
          <div className="flex border-b border-gray-100 mb-6">
            <Skeleton className="h-10 w-24 mr-4" />
            <Skeleton className="h-10 w-32" />
          </div>

          {/* Form Content Skeleton */}
          <div className="space-y-6">
            {/* Resume Content Area */}
            <div>
              <Skeleton className="h-4 w-48 mb-2" />
              <Skeleton className="h-40 w-full" />
            </div>

            {/* Job Details Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Skeleton className="h-4 w-20 mb-2" />
                <Skeleton className="h-10 w-full" />
              </div>
              <div>
                <Skeleton className="h-4 w-24 mb-2" />
                <Skeleton className="h-10 w-full" />
              </div>
            </div>

            {/* Company Size */}
            <div>
              <Skeleton className="h-4 w-24 mb-2" />
              <Skeleton className="h-10 w-full" />
            </div>

            {/* Job Description */}
            <div>
              <Skeleton className="h-4 w-32 mb-2" />
              <Skeleton className="h-40 w-full" />
            </div>

            {/* Submit Button */}
            <div className="flex justify-end">
              <Skeleton className="h-10 w-32" />
            </div>
          </div>
        </div>

        {/* Info Box */}
        <div className="mt-6 bg-blue-50 p-4 rounded-md border border-blue-100">
          <Skeleton className="h-4 w-full" />
        </div>
      </div>
    </main>
  );
}

// Home Page Skeleton
function HomeSkeleton() {
  return (
    <main className="min-h-screen p-6 md:p-12">
      <div className="max-w-6xl mx-auto">
        {/* Header Skeleton */}
        <header className="mb-12 text-center">
          <Skeleton className="h-10 w-80 mx-auto mb-3" />
          <Skeleton className="h-6 w-96 mx-auto" />
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Form Section Skeleton */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <Skeleton className="h-8 w-48 mb-6" />

            <div className="space-y-6">
              {/* Form Fields */}
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i}>
                  <Skeleton className="h-4 w-24 mb-1" />
                  <Skeleton className="h-10 w-full" />
                </div>
              ))}

              {/* Job Description Field */}
              <div>
                <Skeleton className="h-4 w-32 mb-1" />
                <Skeleton className="h-40 w-full" />
              </div>

              {/* Output Type Grid */}
              <div>
                <Skeleton className="h-4 w-24 mb-2" />
                <div className="grid grid-cols-2 gap-3">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <Skeleton key={i} className="h-12 w-full" />
                  ))}
                </div>
              </div>

              {/* Submit Button */}
              <Skeleton className="h-12 w-full" />
            </div>
          </div>

          {/* Generated Content Section Skeleton */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <Skeleton className="h-8 w-40 mb-6" />

            <div className="text-center py-16 bg-gray-50 rounded-lg border border-gray-100">
              <Skeleton className="h-5 w-64 mx-auto mb-2" />
              <Skeleton className="h-4 w-48 mx-auto" />
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

export {
  Skeleton,
  DashboardSkeleton,
  ProfileSkeleton,
  ResumeTailorSkeleton,
  HomeSkeleton,
};
