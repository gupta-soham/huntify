import { PricingTable } from "@clerk/nextjs";

// Force dynamic rendering for this page since PricingTable requires client-side context
export const dynamic = "force-dynamic";

export default function PricingPage() {
  return (
    <div className="max-w-6xl mx-auto py-12 px-4">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold mb-4">Choose Your Plan</h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto">
          Get unlimited access to AI-powered job application tools. Generate
          tailored cover letters, optimize resumes and create personalized
          outreach messages.
        </p>
      </div>

      <div className="mb-8">
        <PricingTable />
      </div>

      <div className="mt-12 text-center">
        <h2 className="text-2xl font-semibold mb-6">
          What's included in all plans
        </h2>
        <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <h3 className="font-semibold mb-2">AI Cover Letters</h3>
            <p className="text-gray-600 text-sm">
              Generate personalized cover letters tailored to specific job
              descriptions and companies.
            </p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <h3 className="font-semibold mb-2">Resume Optimization</h3>
            <p className="text-gray-600 text-sm">
              Optimize your resume content for specific roles using LaTeX
              formatting.
            </p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <h3 className="font-semibold mb-2">Platform Messages</h3>
            <p className="text-gray-600 text-sm">
              Create personalized messages for LinkedIn, Twitter and other
              platforms.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
