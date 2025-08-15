"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { motion, easeInOut } from "motion/react";

const GhostEmptyState = () => {
  const ghostRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (ghostRef.current) {
      import("motion").then(({ animate, easeInOut }) => {
        if (ghostRef.current) {
          animate(
            ghostRef.current,
            { y: [-5, 5] },
            {
              duration: 2,
              ease: easeInOut,
              repeat: Infinity,
              repeatType: "mirror",
            }
          );
        }
      });
    }
  }, []);
  return (
    <motion.div
      className="flex flex-col items-center justify-center py-12"
      initial={{ opacity: 0, y: 30 }}
      animate={{
        opacity: 1,
        y: 0,
        transition: { duration: 0.7, ease: easeInOut },
      }}
    >
      <div className="flex items-center justify-center gap-4 mb-6">
        <div ref={ghostRef}>
          <Image
            src="/Ghost.png"
            alt="Ghost"
            width={80}
            height={80}
            className="w-[60px] h-[60px] object-contain select-none"
            draggable="false"
            priority
          />
        </div>
      </div>
      <h2 className="text-xl font-semibold mb-2 text-gray-800">
        No job applications yet
      </h2>
      <p className="text-gray-500 mb-6">
        Whoops! Looks like you haven't created any applications.
      </p>
      <Link
        href="/"
        className="px-4 py-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-colors inline-flex items-center gap-2 shadow-sm"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <line x1="12" y1="5" x2="12" y2="19"></line>
          <line x1="5" y1="12" x2="19" y2="12"></line>
        </svg>
        Create your first application
      </Link>
    </motion.div>
  );
};

// Force dynamic rendering
export const dynamic = "force-dynamic";
import { useRouter } from "next/navigation";

// Check if we're in a build environment
const isBuildEnv =
  typeof window === "undefined" &&
  process.env.NEXT_PHASE === "phase-production-build";
import { SignedIn, SignedOut, useUser } from "@/components/AuthWrapper";
import { RedirectToSignIn } from "@clerk/nextjs";
import Link from "next/link";
import { Trash2, Copy, Check } from "lucide-react";
import { DashboardSkeleton } from "@/components/ui/skeleton";
import {
  getUserJobApplications,
  deleteJobApplication,
} from "@/app/actions/jobApplications";
import { createOrUpdateUser } from "@/app/actions/users";
import type { JobApplication } from "@/lib/db/schema";
import { UsageDashboard } from "@/components/billing/UsageDashboard";

// Research Display Components
const CompanyResearchCard = ({ research }: { research: string | null }) => {
  if (!research) return null;

  try {
    const data = JSON.parse(research);
    return (
      <div className="mb-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h4 className="font-medium text-blue-900 mb-3 flex items-center gap-2">
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3z" />
          </svg>
          Company Research
        </h4>
        <div className="space-y-2 text-sm">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <span className="font-medium text-blue-800">Growth Stage:</span>
              <span className="ml-2 px-2 py-1 bg-blue-100 rounded text-blue-800 text-xs">
                {data.growthStage}
              </span>
            </div>
            <div>
              <span className="font-medium text-blue-800">Industry:</span>
              <span className="ml-2">{data.industry}</span>
            </div>
          </div>
          <div>
            <span className="font-medium text-blue-800">Funding Status:</span>
            <span className="ml-2">{data.fundingStatus}</span>
          </div>
          {data.keyInsights && data.keyInsights.length > 0 && (
            <div>
              <span className="font-medium text-blue-800">Key Insights:</span>
              <ul className="ml-4 mt-1 space-y-1">
                {data.keyInsights
                  .slice(0, 3)
                  .map((insight: string, index: number) => (
                    <li key={index} className="text-blue-700 text-xs">
                      • {insight}
                    </li>
                  ))}
              </ul>
            </div>
          )}
          {data.researchedAt && (
            <div className="text-xs text-blue-600 mt-2">
              Researched: {new Date(data.researchedAt).toLocaleDateString()}
            </div>
          )}
        </div>
      </div>
    );
  } catch (error) {
    return (
      <div className="mb-6 bg-gray-50 border border-gray-200 rounded-lg p-4">
        <h4 className="font-medium text-gray-700 mb-2">Company Research</h4>
        <p className="text-sm text-gray-600">
          Research data available but not formatted
        </p>
      </div>
    );
  }
};

const ProfileResearchCard = ({ research }: { research: string | null }) => {
  if (!research) return null;

  try {
    const data = JSON.parse(research);
    return (
      <div className="mb-6 bg-green-50 border border-green-200 rounded-lg p-4">
        <h4 className="font-medium text-green-900 mb-3 flex items-center gap-2">
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-6-3a2 2 0 11-4 0 2 2 0 014 0zm-2 4a5 5 0 00-4.546 2.916A5.986 5.986 0 0010 16a5.986 5.986 0 004.546-2.084A5 5 0 0010 11z"
              clipRule="evenodd"
            />
          </svg>
          Profile Research
        </h4>
        <div className="space-y-2 text-sm">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <span className="font-medium text-green-800">Platform:</span>
              <span className="ml-2 capitalize">{data.platform}</span>
            </div>
            <div>
              <span className="font-medium text-green-800">Role Type:</span>
              <span className="ml-2 px-2 py-1 bg-green-100 rounded text-green-800 text-xs">
                {data.roleType?.replace("_", " ")}
              </span>
            </div>
          </div>
          {data.professionalInsights &&
            data.professionalInsights.length > 0 && (
              <div>
                <span className="font-medium text-green-800">
                  Professional Insights:
                </span>
                <ul className="ml-4 mt-1 space-y-1">
                  {data.professionalInsights
                    .slice(0, 2)
                    .map((insight: string, index: number) => (
                      <li key={index} className="text-green-700 text-xs">
                        • {insight}
                      </li>
                    ))}
                </ul>
              </div>
            )}
          {data.messagingStrategy && data.messagingStrategy.length > 0 && (
            <div>
              <span className="font-medium text-green-800">
                Messaging Strategy:
              </span>
              <ul className="ml-4 mt-1 space-y-1">
                {data.messagingStrategy
                  .slice(0, 2)
                  .map((strategy: string, index: number) => (
                    <li key={index} className="text-green-700 text-xs">
                      • {strategy}
                    </li>
                  ))}
              </ul>
            </div>
          )}
          {data.researchedAt && (
            <div className="text-xs text-green-600 mt-2">
              Researched: {new Date(data.researchedAt).toLocaleDateString()}
            </div>
          )}
        </div>
      </div>
    );
  } catch (error) {
    return (
      <div className="mb-6 bg-gray-50 border border-gray-200 rounded-lg p-4">
        <h4 className="font-medium text-gray-700 mb-2">Profile Research</h4>
        <p className="text-sm text-gray-600">
          Research data available but not formatted
        </p>
      </div>
    );
  }
};

export default function Dashboard() {
  const router = useRouter();
  const { isSignedIn } = useUser();
  const [jobApplications, setJobApplications] = useState<JobApplication[]>([]);
  const [selectedJobId, setSelectedJobId] = useState<number | null>(null);
  const [copySuccess, setCopySuccess] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load job applications on component mount
  useEffect(() => {
    const loadJobApplications = async () => {
      if (!isSignedIn) {
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        setError(null);
        // Ensure user exists in database
        await createOrUpdateUser();
        // Get job applications
        const applications = await getUserJobApplications();
        setJobApplications(applications);
      } catch (error) {
        console.error("Error loading job applications:", error);
      } finally {
        setIsLoading(false);
      }
    };

    loadJobApplications();
  }, [isSignedIn]);

  // Redirect if not signed in (skip during build)
  if (!isSignedIn && !isBuildEnv) {
    return <RedirectToSignIn />;
  }

  // During build, return a placeholder
  if (isBuildEnv) {
    return (
      <main className="min-h-screen p-6 md:p-12">
        <div className="max-w-6xl mx-auto">
          <div className="text-center py-24">
            <p className="text-gray-600">Dashboard - Sign in required</p>
          </div>
        </div>
      </main>
    );
  }

  // Show loading state while fetching job applications
  if (isLoading) {
    return <DashboardSkeleton />;
  }

  // Get selected job application details
  const selectedJob = selectedJobId
    ? jobApplications.find((job) => job.id === selectedJobId)
    : null;

  // Handle job deletion
  const handleDelete = async (id: number) => {
    try {
      setIsDeleting(true);
      setError(null);
      await deleteJobApplication(id);
      // Remove from local state
      setJobApplications((prev) => prev.filter((job) => job.id !== id));
      if (selectedJobId === id) {
        setSelectedJobId(null);
      }
    } catch (error) {
      console.error("Error deleting job application:", error);
      setError("Failed to delete job application");
    } finally {
      setIsDeleting(false);
    }
  };

  const copyToClipboard = (text: string, type: string) => {
    navigator.clipboard.writeText(text);
    setCopySuccess(type);
    setTimeout(() => setCopySuccess(null), 2000);
  };

  return (
    <main className="min-h-screen p-6 md:p-12">
      <div className="max-w-6xl mx-auto">
        <SignedIn>
          <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Your Job Applications
              </h1>
              <p className="text-gray-600 mt-1">
                Manage and track your AI-generated job application content
              </p>
            </div>
            <div className="flex gap-3">
              <Link
                href="/profile"
                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 transition-colors flex items-center gap-2 shadow-sm"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                  <circle cx="12" cy="7" r="4"></circle>
                </svg>
                Profile
              </Link>
              <Link
                href="/"
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors flex items-center gap-2 shadow-sm"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="12" y1="5" x2="12" y2="19"></line>
                  <line x1="5" y1="12" x2="19" y2="12"></line>
                </svg>
                New Application
              </Link>
            </div>
          </header>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-md">
              {error}
            </div>
          )}

          {/* Usage Dashboard */}
          <div className="mb-8">
            <UsageDashboard />
          </div>

          {jobApplications.length === 0 ? (
            <div className="flex justify-center items-center min-h-[400px]">
              <GhostEmptyState />
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-1 bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                <h2 className="text-xl font-semibold mb-4">
                  Saved Applications
                </h2>
                <ul className="space-y-2 max-h-[500px] overflow-y-auto pr-2">
                  {jobApplications.map((job) => (
                    <li key={job.id} className="relative">
                      <button
                        onClick={() => setSelectedJobId(job.id)}
                        className={`w-full text-left p-4 rounded-lg transition-all ${selectedJobId === job.id ? "bg-blue-50 border border-blue-200 shadow-md" : "hover:bg-gray-50 border border-gray-100 hover:shadow-sm"}`}
                      >
                        <div className="font-medium truncate pr-8 text-gray-900">
                          {job.jobTitle}
                        </div>
                        <div className="text-sm text-gray-600 truncate flex items-center gap-2 mt-1">
                          <span>{job.companyName}</span>
                          <span className="px-2 py-0.5 bg-gray-100 rounded text-xs">
                            {job.companySize}
                          </span>
                        </div>
                        <div className="flex items-center justify-between mt-2">
                          <div className="text-xs text-gray-500">
                            {new Date(job.createdAt).toLocaleDateString()}
                          </div>
                          <div className="flex gap-1">
                            {job.coverLetter && (
                              <div
                                className="w-2 h-2 bg-green-400 rounded-full"
                                title="Cover Letter"
                              ></div>
                            )}
                            {job.resumeOptimizations && (
                              <div
                                className="w-2 h-2 bg-blue-400 rounded-full"
                                title="Resume Optimization"
                              ></div>
                            )}
                            {job.platformMessage && (
                              <div
                                className="w-2 h-2 bg-purple-400 rounded-full"
                                title="Platform Message"
                              ></div>
                            )}
                            {job.coldEmail && (
                              <div
                                className="w-2 h-2 bg-orange-400 rounded-full"
                                title="Cold Email"
                              ></div>
                            )}
                          </div>
                        </div>
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(job.id);
                        }}
                        className="absolute top-3 right-3 p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors shadow-sm"
                        aria-label="Delete application"
                        disabled={isDeleting}
                      >
                        <Trash2 size={16} />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                {selectedJob ? (
                  <div>
                    <div className="flex justify-between items-start mb-6">
                      <div>
                        <h2 className="text-2xl font-semibold">
                          {selectedJob.jobTitle}
                        </h2>
                        <p className="text-gray-600">
                          {selectedJob.companyName}
                        </p>
                        {selectedJob.companySize && (
                          <p className="text-sm text-gray-500 mt-1">
                            Company Size: {selectedJob.companySize}
                          </p>
                        )}
                      </div>
                      <button
                        onClick={() => handleDelete(selectedJob.id)}
                        className="px-3 py-1 bg-red-50 text-red-600 rounded-md hover:bg-red-100 transition-colors text-sm flex items-center gap-1 shadow-sm"
                        disabled={isDeleting}
                      >
                        <Trash2 size={14} /> Delete
                      </button>
                    </div>

                    <div className="mb-6">
                      <h3 className="text-lg font-medium mb-3 pb-1 border-b border-gray-100">
                        Job Description
                      </h3>
                      <div className="bg-gray-50 p-4 rounded-md whitespace-pre-wrap text-sm max-h-[200px] overflow-y-auto pr-2 border border-gray-100 shadow-sm">
                        {selectedJob.jobDescription}
                      </div>
                    </div>

                    {/* Generated Content */}
                    <div className="border-t pt-6">
                      <h3 className="text-lg font-medium mb-4">
                        Generated Content
                      </h3>

                      {/* Cover Letter */}
                      {selectedJob.coverLetter && (
                        <div className="mb-6">
                          <div className="flex justify-between items-center mb-3 pb-1 border-b border-gray-100">
                            <h4 className="font-medium">Cover Letter</h4>
                            <button
                              onClick={() =>
                                copyToClipboard(
                                  selectedJob.coverLetter || "",
                                  "coverLetter"
                                )
                              }
                              className={`flex items-center gap-1 text-sm px-3 py-1 rounded-full transition-colors shadow-sm ${copySuccess === "coverLetter" ? "bg-green-100 text-green-700" : "text-blue-600 hover:text-blue-800 hover:bg-blue-50"}`}
                            >
                              {copySuccess === "coverLetter" ? (
                                <>
                                  <Check size={14} /> Copied!
                                </>
                              ) : (
                                <>
                                  <Copy size={14} /> Copy
                                </>
                              )}
                            </button>
                          </div>
                          <div className="bg-gray-50 p-4 rounded-md whitespace-pre-wrap text-sm max-h-[300px] overflow-y-auto border border-gray-100 shadow-sm">
                            {selectedJob.coverLetter}
                          </div>
                        </div>
                      )}

                      {/* Resume Optimizations */}
                      {selectedJob.resumeOptimizations && (
                        <div className="mb-6">
                          <div className="flex justify-between items-center mb-3 pb-1 border-b border-gray-100">
                            <h4 className="font-medium">
                              Resume Optimizations
                            </h4>
                            <button
                              onClick={() =>
                                copyToClipboard(
                                  selectedJob.resumeOptimizations || "",
                                  "resumeOptimizations"
                                )
                              }
                              className={`flex items-center gap-1 text-sm px-3 py-1 rounded-full transition-colors ${copySuccess === "resumeOptimizations" ? "bg-green-100 text-green-700" : "text-blue-600 hover:text-blue-800 hover:bg-blue-50"}`}
                            >
                              {copySuccess === "resumeOptimizations" ? (
                                <>
                                  <Check size={14} /> Copied!
                                </>
                              ) : (
                                <>
                                  <Copy size={14} /> Copy
                                </>
                              )}
                            </button>
                          </div>
                          <div className="bg-gray-50 p-4 rounded-md whitespace-pre-wrap text-sm max-h-[300px] overflow-y-auto border border-gray-100">
                            {selectedJob.resumeOptimizations}
                          </div>
                        </div>
                      )}

                      {/* Platform Message */}
                      {selectedJob.platformMessage && (
                        <div className="mb-6">
                          <div className="flex justify-between items-center mb-3 pb-1 border-b border-gray-100">
                            <h4 className="font-medium">Platform Message</h4>
                            <button
                              onClick={() =>
                                copyToClipboard(
                                  selectedJob.platformMessage || "",
                                  "platformMessage"
                                )
                              }
                              className={`flex items-center gap-1 text-sm px-3 py-1 rounded-full transition-colors ${copySuccess === "platformMessage" ? "bg-green-100 text-green-700" : "text-blue-600 hover:text-blue-800 hover:bg-blue-50"}`}
                            >
                              {copySuccess === "platformMessage" ? (
                                <>
                                  <Check size={14} /> Copied!
                                </>
                              ) : (
                                <>
                                  <Copy size={14} /> Copy
                                </>
                              )}
                            </button>
                          </div>
                          <div className="bg-gray-50 p-4 rounded-md whitespace-pre-wrap text-sm max-h-[300px] overflow-y-auto border border-gray-100">
                            {selectedJob.platformMessage}
                          </div>
                        </div>
                      )}

                      {/* Cold Email */}
                      {selectedJob.coldEmail && (
                        <div className="mb-6">
                          <div className="flex justify-between items-center mb-3 pb-1 border-b border-gray-100">
                            <h4 className="font-medium">Cold Email</h4>
                            <button
                              onClick={() =>
                                copyToClipboard(
                                  selectedJob.coldEmail || "",
                                  "coldEmail"
                                )
                              }
                              className={`flex items-center gap-1 text-sm px-3 py-1 rounded-full transition-colors ${copySuccess === "coldEmail" ? "bg-green-100 text-green-700" : "text-blue-600 hover:text-blue-800 hover:bg-blue-50"}`}
                            >
                              {copySuccess === "coldEmail" ? (
                                <>
                                  <Check size={14} /> Copied!
                                </>
                              ) : (
                                <>
                                  <Copy size={14} /> Copy
                                </>
                              )}
                            </button>
                          </div>
                          <div className="bg-gray-50 p-4 rounded-md whitespace-pre-wrap text-sm max-h-[300px] overflow-y-auto border border-gray-100">
                            {selectedJob.coldEmail}
                          </div>
                        </div>
                      )}

                      {!selectedJob.coverLetter &&
                        !selectedJob.resumeOptimizations &&
                        !selectedJob.platformMessage &&
                        !selectedJob.coldEmail && (
                          <div className="text-center py-12 bg-gray-50 rounded-lg border border-gray-100">
                            <p className="text-gray-500 mb-4">
                              No generated content yet
                            </p>
                            <Link
                              href="/"
                              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors inline-flex items-center gap-2 shadow-sm"
                            >
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="16"
                                height="16"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              >
                                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                              </svg>
                              Generate content
                            </Link>
                          </div>
                        )}
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-24 text-gray-500 bg-gray-50 rounded-lg border border-gray-100">
                    <p className="text-lg mb-2">
                      Select a job application to view details
                    </p>
                    <p className="text-sm">
                      Or create a new application to get started
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </SignedIn>

        <SignedOut>
          <div className="text-center py-24 bg-white rounded-lg shadow-sm border border-gray-100">
            <h2 className="text-2xl font-semibold mb-4">
              Sign in to view your dashboard
            </h2>
            <p className="text-gray-600 mb-8 max-w-md mx-auto">
              You need to be signed in to access your saved job applications and
              generated content.
            </p>
            {!isBuildEnv && <RedirectToSignIn />}
          </div>
        </SignedOut>
      </div>
    </main>
  );
}
