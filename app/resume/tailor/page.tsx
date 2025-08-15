"use client";

import {
  createOrUpdateUser,
  getResumeContent,
  getUserProfile,
  updateResumeContent,
} from "@/app/actions/users";
import { SignedIn, SignedOut, useUser } from "@/components/AuthWrapper";
import { UnsavedChangesDialog } from "@/components/UnsavedChangesDialog";
import { ProtectedGeneration } from "@/components/billing/ProtectedGeneration";
import { ResumeTailorSkeleton } from "@/components/ui/skeleton";
import type { User } from "@/lib/db/schema";
import { RedirectToSignIn } from "@clerk/nextjs";
import { ArrowLeft, Copy, Edit, FileText, Loader2, Save } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

// Check if we're in a build environment
const isBuildEnv =
  typeof window === "undefined" &&
  process.env.NEXT_PHASE === "phase-production-build";

export default function ResumeTailorPage() {
  // Skip Clerk hooks during build
  const userInfo = !isBuildEnv ? useUser() : { user: null, isSignedIn: false };
  const { user, isSignedIn } = userInfo;
  const [userProfile, setUserProfile] = useState<User | null>(null);
  const [resumeContent, setResumeContent] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [companySize, setCompanySize] = useState("medium");
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingProfile, setIsLoadingProfile] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [optimizedContent, setOptimizedContent] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<"form" | "result">("form");
  const [showUnsavedDialog, setShowUnsavedDialog] = useState(false);
  const [pendingNavigation, setPendingNavigation] = useState<
    (() => void) | null
  >(null);

  // Load user profile and resume content on component mount
  useEffect(() => {
    const loadUserProfile = async () => {
      if (!isSignedIn) {
        setIsLoadingProfile(false);
        return;
      }

      try {
        setIsLoadingProfile(true);
        // Ensure user exists in database
        await createOrUpdateUser();
        // Get user profile
        const profile = await getUserProfile();
        setUserProfile(profile);

        // Always load the current resume content from database
        const currentResumeContent = await getResumeContent();
        if (currentResumeContent) {
          setResumeContent(currentResumeContent);
        }
      } catch (error) {
        console.error("Error loading user profile:", error);
        setError("Failed to load user profile");
      } finally {
        setIsLoadingProfile(false);
      }
    };

    loadUserProfile();
  }, [isSignedIn]);

  // Handle browser navigation/refresh with unsaved changes
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (optimizedContent && activeTab === "result") {
        e.preventDefault();
        e.returnValue =
          "You have unsaved resume changes. Are you sure you want to leave?";
        return "You have unsaved resume changes. Are you sure you want to leave?";
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [optimizedContent, activeTab]);

  // Redirect if not signed in (skip during build)
  if (!isSignedIn && !isBuildEnv) {
    return <RedirectToSignIn />;
  }

  // During build, return a placeholder
  if (isBuildEnv) {
    return (
      <main className="min-h-screen p-6 md:p-12 bg-gray-50">
        <div className="max-w-4xl mx-auto">
          <div className="text-center py-24">
            <p className="text-gray-600">Resume Tailor - Sign in required</p>
          </div>
        </div>
      </main>
    );
  }

  // Show loading state while fetching user profile
  if (isLoadingProfile) {
    return <ResumeTailorSkeleton />;
  }

  // Check for unsaved changes before navigation or new generation
  const checkUnsavedChanges = (callback: () => void) => {
    if (optimizedContent && activeTab === "result") {
      setPendingNavigation(() => callback);
      setShowUnsavedDialog(true);
    } else {
      callback();
    }
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!resumeContent || !jobTitle || !companyName || !jobDescription) {
      setError("Please fill in all required fields");
      return;
    }

    // Check for unsaved changes before generating new content
    const generateContent = async () => {
      try {
        setIsLoading(true);
        setError(null);

        // Always use the current resume content from database
        const currentResumeContent = await getResumeContent();
        if (!currentResumeContent) {
          setError("No resume content found. Please add your resume first.");
          return;
        }

        const response = await fetch("/api/resume/tailor", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            resumeContent: currentResumeContent,
            jobTitle,
            companyName,
            jobDescription,
            companySize,
          }),
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Failed to tailor resume");
        }

        setOptimizedContent(data.optimizedContent);
        setSuggestions(data.suggestions || []);
        setActiveTab("result");
      } catch (error) {
        console.error("Error tailoring resume:", error);
        setError((error as Error).message);
      } finally {
        setIsLoading(false);
      }
    };

    checkUnsavedChanges(generateContent);
  };

  // Handle saving optimized resume
  const handleSaveOptimized = async () => {
    if (!optimizedContent) return;

    try {
      setIsLoading(true);
      setError(null);
      const updatedUser = await updateResumeContent(optimizedContent);
      setUserProfile(updatedUser);
      setResumeContent(optimizedContent);
      setOptimizedContent(null);
      setSuggestions([]);
      setActiveTab("form");
    } catch (error) {
      console.error("Error saving optimized resume:", error);
      setError((error as Error).message);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle copying optimized resume to clipboard
  const handleCopyOptimized = async () => {
    if (!optimizedContent) return;

    try {
      await navigator.clipboard.writeText(optimizedContent);
      // Show success feedback (you could add a toast here)
      console.log("Resume copied to clipboard");
    } catch (error) {
      console.error("Error copying to clipboard:", error);
      setError("Failed to copy to clipboard");
    }
  };

  // Handle discarding optimized resume
  const handleDiscardOptimized = () => {
    setOptimizedContent(null);
    setSuggestions([]);
    setActiveTab("form");
  };

  // Dialog handlers
  const handleDialogSave = async () => {
    setShowUnsavedDialog(false);
    await handleSaveOptimized();
    if (pendingNavigation) {
      pendingNavigation();
      setPendingNavigation(null);
    }
  };

  const handleDialogDiscard = () => {
    setShowUnsavedDialog(false);
    handleDiscardOptimized();
    if (pendingNavigation) {
      pendingNavigation();
      setPendingNavigation(null);
    }
  };

  const handleDialogCancel = () => {
    setShowUnsavedDialog(false);
    setPendingNavigation(null);
  };

  return (
    <main className="min-h-screen p-6 md:p-12 bg-gray-50">
      <div className="max-w-4xl mx-auto">
        <SignedIn>
          <header className="flex justify-between items-center mb-8">
            <div className="flex items-center gap-2">
              <button
                onClick={() =>
                  checkUnsavedChanges(() => (window.location.href = "/profile"))
                }
                className="p-2 bg-white border border-gray-200 rounded-md hover:bg-gray-50 transition-colors"
              >
                <ArrowLeft size={20} />
              </button>
              <h1 className="text-3xl font-bold">Tailor Your Resume</h1>
            </div>
          </header>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-md mb-6">
              {error}
            </div>
          )}

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <div className="flex border-b border-gray-100 mb-6">
              <button
                className={`px-4 py-2 font-medium ${
                  activeTab === "form"
                    ? "text-blue-600 border-b-2 border-blue-600"
                    : "text-gray-500 hover:text-gray-700"
                }`}
                onClick={() => checkUnsavedChanges(() => setActiveTab("form"))}
              >
                Job Details
              </button>
              <button
                className={`px-4 py-2 font-medium ${
                  activeTab === "result"
                    ? "text-blue-600 border-b-2 border-blue-600"
                    : "text-gray-500 hover:text-gray-700"
                }`}
                onClick={() => setActiveTab("result")}
                disabled={!optimizedContent}
              >
                Tailored Resume
              </button>
            </div>

            {activeTab === "form" ? (
              <ProtectedGeneration
                fallback={
                  <div className="text-center py-8">
                    <h3 className="text-lg font-medium mb-2">
                      Subscription Required
                    </h3>
                    <p className="text-gray-600">
                      Subscribe to a plan to access AI-powered resume tailoring.
                    </p>
                  </div>
                }
              >
                <form onSubmit={handleSubmit}>
                  <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Your Resume (LaTeX format)
                    </label>
                    {resumeContent ? (
                      <div className="relative">
                        <textarea
                          readOnly
                          value={resumeContent}
                          className="w-full h-40 p-4 border border-gray-200 rounded-md font-mono text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="Your LaTeX resume content"
                          required
                        />
                        <div className="absolute top-2 right-2 bg-blue-50 text-blue-600 text-xs px-2 py-1 rounded">
                          Current resume from database
                        </div>
                      </div>
                    ) : (
                      <div className="text-center py-12 bg-gray-50 rounded-lg border border-gray-100">
                        <p className="text-gray-500 mb-4">
                          No resume content found
                        </p>
                        <Link
                          href="/profile"
                          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors inline-flex items-center gap-1.5"
                        >
                          <Edit size={16} />
                          Add your resume first
                        </Link>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Job Title
                      </label>
                      <input
                        type="text"
                        value={jobTitle}
                        onChange={(e) => setJobTitle(e.target.value)}
                        className="w-full p-2 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="e.g. Software Engineer"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Company Name
                      </label>
                      <input
                        type="text"
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        className="w-full p-2 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="e.g. Acme Inc."
                        required
                      />
                    </div>
                  </div>

                  <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Company Size
                    </label>
                    <select
                      value={companySize}
                      onChange={(e) => setCompanySize(e.target.value)}
                      className="w-full p-2 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="small">Small (1-50 employees)</option>
                      <option value="medium">Medium (51-500 employees)</option>
                      <option value="large">Large (501-5000 employees)</option>
                      <option value="enterprise">
                        Enterprise (5000+ employees)
                      </option>
                    </select>
                  </div>

                  <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Job Description
                    </label>
                    <textarea
                      value={jobDescription}
                      onChange={(e) => setJobDescription(e.target.value)}
                      className="w-full h-40 p-4 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Paste the job description here"
                      required
                    />
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors flex items-center gap-2"
                      disabled={isLoading || !resumeContent}
                    >
                      {isLoading ? (
                        <>
                          <Loader2 size={16} className="animate-spin" />
                          Tailoring...
                        </>
                      ) : (
                        <>
                          <FileText size={16} />
                          Tailor Resume
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </ProtectedGeneration>
            ) : (
              <ProtectedGeneration
                fallback={
                  <div className="text-center py-8">
                    <h3 className="text-lg font-medium mb-2">
                      Subscription Required
                    </h3>
                    <p className="text-gray-600">
                      Subscribe to a plan to access AI-powered resume tailoring
                      results.
                    </p>
                  </div>
                }
              >
                <div>
                  {optimizedContent ? (
                    <>
                      <div className="mb-6">
                        <h2 className="text-xl font-semibold mb-4">
                          Tailored Resume
                        </h2>
                        <div className="bg-gray-50 p-4 rounded-md whitespace-pre-wrap font-mono text-sm h-96 overflow-y-auto border border-gray-100">
                          {optimizedContent}
                        </div>
                      </div>

                      <div className="flex justify-end gap-4">
                        <button
                          onClick={handleCopyOptimized}
                          className="px-4 py-2 border border-gray-200 rounded-md hover:bg-gray-50 transition-colors flex items-center gap-2"
                          disabled={isLoading}
                        >
                          <Copy size={16} />
                          Copy Resume
                        </button>
                        <button
                          onClick={handleSaveOptimized}
                          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors flex items-center gap-2"
                          disabled={isLoading}
                        >
                          {isLoading ? (
                            <>
                              <Loader2 size={16} className="animate-spin" />
                              Updating...
                            </>
                          ) : (
                            <>
                              <Save size={16} />
                              Update in Database
                            </>
                          )}
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="text-center py-16">
                      <p className="text-gray-500 mb-4">
                        No tailored resume yet. Fill in the job details and
                        click "Tailor Resume".
                      </p>
                      <button
                        onClick={() => setActiveTab("form")}
                        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                      >
                        Go to Job Details
                      </button>
                    </div>
                  )}
                </div>
              </ProtectedGeneration>
            )}
          </div>

          <div className="mt-6 text-sm text-gray-500 bg-blue-50 p-4 rounded-md border border-blue-100">
            <p className="flex items-start gap-2">
              <span className="text-blue-500 mt-0.5">ℹ️</span>
              <span>
                Tailoring your resume to match the job description increases
                your chances of getting past ATS systems and catching the
                recruiter's attention.
              </span>
            </p>
          </div>
        </SignedIn>

        <SignedOut>
          <div className="text-center py-24 bg-white rounded-lg shadow-sm border border-gray-100">
            <h2 className="text-2xl font-semibold mb-4">
              Sign in to tailor your resume
            </h2>
            <p className="text-gray-600 mb-6 max-w-md mx-auto">
              You need to be signed in to access the resume tailoring feature.
            </p>
            {!isBuildEnv && <RedirectToSignIn />}
          </div>
        </SignedOut>

        {/* Unsaved Changes Dialog */}
        <UnsavedChangesDialog
          open={showUnsavedDialog}
          onOpenChange={setShowUnsavedDialog}
          onSave={handleDialogSave}
          onDiscard={handleDialogDiscard}
          onCancel={handleDialogCancel}
          isLoading={isLoading}
        />
      </div>
    </main>
  );
}
