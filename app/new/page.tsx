"use client";

import {
  createJobApplication,
  updateJobApplicationContent,
} from "@/app/actions/jobApplications";
import { getResumeContent, updateResumeContent } from "@/app/actions/users";
import {
  SignInButton,
  SignUpButton,
  SignedIn,
  SignedOut,
  useUser,
} from "@/components/AuthWrapper";
import { UnsavedChangesDialog } from "@/components/UnsavedChangesDialog";
import { ProtectedGeneration } from "@/components/billing/ProtectedGeneration";
import { HomeSkeleton } from "@/components/ui/skeleton";
import { zodResolver } from "@hookform/resolvers/zod";
import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import Link from "next/link";

// Animated Copy Button Component
const CopyButton = ({ content }: { content: string }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error("Failed to copy:", error);
    }
  };

  return (
    <button
      onClick={handleCopy}
      className="px-6 py-3 bg-gray-100 rounded-xl hover:bg-gray-200 transition-all duration-200 flex items-center gap-2 font-medium border border-gray-200 hover:border-gray-300"
    >
      <div
        className={`transition-transform duration-200 ${
          copied ? "scale-110" : "scale-100"
        }`}
      >
        {copied ? (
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
            className="text-green-600"
          >
            <polyline points="20,6 9,17 4,12"></polyline>
          </svg>
        ) : (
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
            <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2 2v1"></path>
          </svg>
        )}
      </div>
      <span
        className={`transition-colors duration-200 ${
          copied ? "text-green-600" : ""
        }`}
      >
        {copied ? "Copied!" : "Copy to Clipboard"}
      </span>
    </button>
  );
};

// Form validation schema
const formSchema = z.object({
  jobTitle: z.string().min(1, "Job title is required"),
  companyName: z.string().min(1, "Company name is required"),
  companyWebsite: z
    .string()
    .min(1, "Company website is required")
    .regex(
      /^https?:\/\/(www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_\+.~#?&//=]*)\/?$/,
      "Please enter a valid website URL (e.g., https://company.com)"
    ),
  jobDescription: z
    .string()
    .min(10, "Job description is required (min 10 characters)"),
  companySize: z.enum(["startup", "small", "medium", "large"], {
    required_error: "Please select a company size",
  }),
  requiresVisaSponsorship: z.boolean(),
  roleLevel: z.enum(
    [
      "intern",
      "entry-level",
      "mid-level",
      "senior",
      "staff",
      "principal",
      "vp",
      "cto",
      "founding-engineer",
      "consultant",
      "freelance",
    ],
    {
      required_error: "Please select a role level",
    }
  ),
  outputType: z.enum([
    "coverLetter",
    "resumeOptimization",
    "platformMessage",
    "coldEmail",
  ]),
  platform: z.string().optional(),
  recruiterProfile: z
    .string()
    .regex(
      /^https?:\/\/(www\.)?(linkedin\.com\/in\/[-a-zA-Z0-9@:%._\+~#=]{1,256}|(?:twitter\.com\/|x\.com\/)[-a-zA-Z0-9@:%._\+~#=]{1,256})\/?$/,
      "Please enter a valid LinkedIn or Twitter/X profile URL"
    )
    .optional()
    .or(z.literal("")),
  linkedinProfile: z
    .string()
    .regex(
      /^https?:\/\/(www\.)?linkedin\.com\/in\/[-a-zA-Z0-9@:%._\+~#=]{1,256}\/?$/,
      "Please enter a valid LinkedIn profile URL"
    )
    .optional()
    .or(z.literal("")),
});

type FormValues = z.infer<typeof formSchema>;

export default function Home() {
  const { isSignedIn } = useUser();
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedContent, setGeneratedContent] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [aiStatus, setAiStatus] = useState<{
    tested: boolean;
    working: boolean;
  }>({
    tested: false,
    working: false,
  });
  const [showUnsavedDialog, setShowUnsavedDialog] = useState(false);
  const [pendingNavigation, setPendingNavigation] = useState<
    (() => void) | null
  >(null);
  const [isResumeOptimization, setIsResumeOptimization] = useState(false);
  const [, setUserProfile] = useState<any>(null);
  const [isProfileComplete, setIsProfileComplete] = useState(true);
  const [isInitialLoading, setIsInitialLoading] = useState(true);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      outputType: "coverLetter",
      requiresVisaSponsorship: false,
      roleLevel: "mid-level",
    },
  });

  const outputType = watch("outputType");

  // Check user profile completion
  React.useEffect(() => {
    const checkProfile = async () => {
      try {
        const response = await fetch("/api/profile-check");
        const data = await response.json();
        setUserProfile(data.profile);
        setIsProfileComplete(data.isComplete);
      } catch (error) {
        console.warn("Failed to check profile:", error);
        setIsProfileComplete(false);
      } finally {
        setIsInitialLoading(false);
      }
    };

    checkProfile();
  }, []);

  // Test AI connection on component mount
  React.useEffect(() => {
    let isMounted = true;

    const testAiConnection = async () => {
      try {
        console.log("Testing AI connection...");
        const response = await fetch("/api/test-ai");
        const data = await response.json();
        console.log("AI test response:", data);

        if (!isMounted) return; // Prevent state updates if component unmounted

        if (!data.success) {
          // Handle specific error types
          if (data.error === "RATE_LIMIT_EXCEEDED") {
            console.error("API rate limit exceeded");
            setAiStatus({ tested: true, working: false });
          } else if (data.error === "INVALID_API_KEY") {
            console.error("Invalid API key");
            setError("The Google Gemini API key is invalid or not configured.");
            import("sonner").then(({ toast }) => {
              toast.error("API Key Invalid", {
                description:
                  "The Google Gemini API key is invalid or not configured.",
                duration: 5000,
              });
            });
            setAiStatus({ tested: true, working: false });
          } else {
            console.error("AI connection failed:", data.message);
            setError("Failed to connect to AI service.");
            import("sonner").then(({ toast }) => {
              toast.error("AI Connection Failed", {
                description: "Failed to connect to AI service.",
                duration: 5000,
              });
            });
            setAiStatus({ tested: true, working: false });
          }
        } else {
          console.log("AI test successful:", data.message);
          setAiStatus({ tested: true, working: true });
        }
      } catch (error) {
        console.error("Error testing AI connection:", error);
        setError(
          "Failed to connect to AI service. Please check your network connection."
        );
        setAiStatus({ tested: true, working: false });
      }
    };

    testAiConnection();

    return () => {
      isMounted = false;
    };
  }, []);

  // Handle browser navigation/refresh with unsaved changes
  React.useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (generatedContent && isResumeOptimization) {
        e.preventDefault();
        e.returnValue =
          "You have unsaved resume changes. Are you sure you want to leave?";
        return "You have unsaved resume changes. Are you sure you want to leave?";
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [generatedContent, isResumeOptimization]);

  // Check for unsaved changes before navigation or new generation
  const checkUnsavedChanges = (callback: () => void) => {
    if (generatedContent && isResumeOptimization) {
      setPendingNavigation(() => callback);
      setShowUnsavedDialog(true);
    } else {
      callback();
    }
  };

  const onSubmit = async (data: FormValues) => {
    const generateContent = async () => {
      try {
        setIsGenerating(true);
        setGeneratedContent(""); // Clear previous content
        setError(null);
        setIsResumeOptimization(data.outputType === "resumeOptimization");
        console.log("Starting content generation...");

        // For resume optimization, use the current resume content from database
        if (data.outputType === "resumeOptimization") {
          const currentResumeContent = await getResumeContent();
          if (!currentResumeContent) {
            setError("No resume content found. Please add your resume first.");
            return;
          }

          // Use the resume tailor API for resume optimization
          const response = await fetch("/api/resume/tailor", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              resumeContent: currentResumeContent,
              jobTitle: data.jobTitle,
              companyName: data.companyName,
              jobDescription: data.jobDescription,
              companySize: data.companySize,
              requiresVisaSponsorship: data.requiresVisaSponsorship,
              roleLevel: data.roleLevel,
            }),
          });

          const tailorData = await response.json();

          if (!response.ok) {
            throw new Error(tailorData.error || "Failed to optimize resume");
          }

          setGeneratedContent(tailorData.optimizedContent);
          return;
        }

        // Create job application using new server action for other types
        const jobApplication = await createJobApplication({
          jobTitle: data.jobTitle,
          companyName: data.companyName,
          companyWebsite: data.companyWebsite,
          jobDescription: data.jobDescription,
          companySize: data.companySize,
          requiresVisaSponsorship: data.requiresVisaSponsorship,
          roleLevel: data.roleLevel,
          linkedinProfile: data.linkedinProfile,
        });

        // Call the AI generation API for other content types
        const apiEndpoint = "/api/generate"; // Always use our simplified API
        console.log(`Using API endpoint: ${apiEndpoint}`);

        const response = await fetch(apiEndpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            jobTitle: data.jobTitle,
            companyName: data.companyName,
            companyWebsite: data.companyWebsite,
            jobDescription: data.jobDescription,
            companySize: data.companySize,
            requiresVisaSponsorship: data.requiresVisaSponsorship,
            roleLevel: data.roleLevel,
            outputType: data.outputType,
            platform: data.platform,
            recruiterProfile: data.recruiterProfile,
            linkedinProfile: data.linkedinProfile,
          }),
        });

        if (!response.ok) {
          // Check if it's a rate limit error
          if (response.status === 429) {
            const errorData = await response.json();
            import("sonner").then(({ toast }) => {
              toast.error("API Rate Limit Exceeded", {
                description:
                  errorData.message ||
                  "You've exceeded the Google Gemini API rate limit. Please try again later or upgrade your plan.",
                duration: 5000,
              });
            });
            throw new Error("API rate limit exceeded. Please try again later.");
          } else {
            throw new Error("Failed to generate content");
          }
        }

        // Handle streaming response
        console.log("Response received, status:", response.status);

        const reader = response.body?.getReader();
        const decoder = new TextDecoder();
        let content = "";

        if (reader) {
          try {
            console.log("Stream reader available, starting to read chunks");
            while (true) {
              const { done, value } = await reader.read();
              if (done) {
                console.log("Stream reading complete");
                break;
              }

              const chunk = decoder.decode(value, { stream: true });
              console.log("Received chunk of length:", chunk.length);
              if (chunk.length > 0) {
                content += chunk;

                // Update UI with each chunk for real-time display
                setGeneratedContent((prevContent) => {
                  const newContent = prevContent + chunk;
                  console.log("Updated content length:", newContent.length);
                  return newContent;
                });
              }
            }
          } catch (readError) {
            console.error("Error reading stream:", readError);
            // If we have partial content, still use it
            if (content) {
              console.log(
                "Using partial content despite error, length:",
                content.length
              );
              setGeneratedContent(content);
            } else {
              throw readError;
            }
          }
        } else {
          // Fallback if reader is not available
          console.log("Stream reader not available, using text() method");
          const text = await response.text();
          content = text;
          console.log("Received text content of length:", text.length);
          if (text.length > 0) {
            console.log("Text preview:", text.substring(0, 50) + "...");
            setGeneratedContent(text);
          } else {
            console.log("Received empty text response");
            setGeneratedContent("No content was generated. Please try again.");
          }
        }

        // Update job application with generated content using new server action
        const contentUpdate: {
          coverLetter?: string;
          resumeOptimizations?: string;
          platformMessage?: string;
          coldEmail?: string;
        } = {};

        contentUpdate[data.outputType as keyof typeof contentUpdate] = content;

        console.log(
          "Updating job application with content type:",
          data.outputType
        );
        console.log("Content length to save:", content.length);

        await updateJobApplicationContent(jobApplication.id, contentUpdate);
      } catch (error) {
        console.error("Error generating content:", error);
        const errorMessage =
          error instanceof Error ? error.message : "Failed to generate content";
        setError(errorMessage);

        // Show toast notification for the error
        import("sonner").then(({ toast }) => {
          toast.error("Content Generation Failed", {
            description: errorMessage,
            duration: 5000,
          });
        });
      } finally {
        setIsGenerating(false);
        console.log("Generation process completed");
      }
    };

    // Check for unsaved changes before generating new content
    checkUnsavedChanges(generateContent);
  };

  // Handle saving optimized resume to database
  const handleSaveResume = async () => {
    if (!generatedContent || !isResumeOptimization) return;

    try {
      setIsGenerating(true);
      setError(null);
      await updateResumeContent(generatedContent);
      setGeneratedContent("");
      setIsResumeOptimization(false);
    } catch (error) {
      console.error("Error saving resume:", error);
      setError((error as Error).message);
    } finally {
      setIsGenerating(false);
    }
  };

  // Handle copying resume to clipboard
  const handleCopyResume = async () => {
    if (!generatedContent) return;

    try {
      await navigator.clipboard.writeText(generatedContent);
      console.log("Resume copied to clipboard");
    } catch (error) {
      console.error("Error copying to clipboard:", error);
      setError("Failed to copy to clipboard");
    }
  };

  // Dialog handlers
  const handleDialogSave = async () => {
    setShowUnsavedDialog(false);
    await handleSaveResume();
    if (pendingNavigation) {
      pendingNavigation();
      setPendingNavigation(null);
    }
  };

  const handleDialogDiscard = () => {
    setShowUnsavedDialog(false);
    setGeneratedContent("");
    setIsResumeOptimization(false);
    if (pendingNavigation) {
      pendingNavigation();
      setPendingNavigation(null);
    }
  };

  const handleDialogCancel = () => {
    setShowUnsavedDialog(false);
    setPendingNavigation(null);
  };

  // Show loading skeleton while checking profile and AI status
  if (isInitialLoading) {
    return <HomeSkeleton />;
  }

  return (
    <main className="min-h-screen p-6 md:p-12 relative">
      {/* Full Page Profile Completion Overlay */}
      {isSignedIn && !isProfileComplete && (
        <div
          className="fixed inset-0 bg-black/60 z-40 flex items-center justify-center p-4"
          data-profile-incomplete="true"
        >
          <div className="bg-white rounded-lg border border-gray-200 p-8 max-w-md w-full">
            <div className="text-center mb-6">
              <div className="w-12 h-12 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                <svg
                  className="h-6 w-6 text-gray-600"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={1.5}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                  />
                </svg>
              </div>
              <h2 className="text-lg font-semibold mb-2 text-gray-900">
                Please Complete Your Profile
              </h2>
              <p className="text-sm text-gray-600 leading-relaxed">
                Add your professional details to generate personalized job
                application content.
              </p>
            </div>
            <Link
              href="/profile"
              className="block w-full text-center px-4 py-2 bg-black text-white rounded-md hover:bg-gray-800 transition-colors text-sm font-medium"
            >
              Complete Profile
            </Link>
          </div>
        </div>
      )}

      <div className="max-w-6xl mx-auto">
        <header className="mb-16 text-center">
          <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
            Job Application Assistant
          </h1>
          <p className="text-gray-600 text-xl max-w-3xl mx-auto leading-relaxed">
            Generate tailored content for your job applications using AI-powered
            tools
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div className="bg-white p-8 rounded-2xl shadow-lg border border-gray-100/50 backdrop-blur-sm">
            <h2 className="text-2xl font-bold mb-8 text-gray-900">
              Create New Application
            </h2>

            <SignedIn>
              {aiStatus.tested && !aiStatus.working && (
                <div className="mb-8 p-5 bg-amber-50 border border-amber-200 text-amber-800 rounded-xl">
                  <div className="flex items-start gap-3">
                    <svg
                      className="w-5 h-5 text-amber-500 mt-0.5 flex-shrink-0"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                        clipRule="evenodd"
                      />
                    </svg>
                    <div>
                      <p className="font-semibold">AI Service Using Fallback</p>
                      <p className="text-sm mt-1 text-amber-700">
                        Content generation will work with simplified responses.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {error && (
                <div className="mb-8 p-5 bg-red-50 border border-red-200 text-red-800 rounded-xl">
                  <div className="flex items-start gap-3">
                    <svg
                      className="w-5 h-5 text-red-500 mt-0.5 flex-shrink-0"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                        clipRule="evenodd"
                      />
                    </svg>
                    <p className="font-medium">{error}</p>
                  </div>
                </div>
              )}
              <ProtectedGeneration
                fallback={
                  <div className="text-center py-8">
                    <h3 className="text-lg font-medium mb-2">
                      Subscription Required
                    </h3>
                    <p className="text-gray-600">
                      Subscribe to a plan to access AI-powered content
                      generation for your job applications.
                    </p>
                  </div>
                }
              >
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
                  <div>
                    <label
                      htmlFor="jobTitle"
                      className="block text-sm font-semibold mb-2 text-gray-700"
                    >
                      Job Title
                    </label>
                    <input
                      id="jobTitle"
                      {...register("jobTitle")}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-gray-50/50 hover:bg-white"
                      placeholder="Software Engineer"
                    />
                    {errors.jobTitle && (
                      <p className="text-red-500 text-sm mt-2 flex items-center gap-1">
                        <svg
                          className="w-4 h-4"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path
                            fillRule="evenodd"
                            d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                            clipRule="evenodd"
                          />
                        </svg>
                        {errors.jobTitle.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="companyName"
                      className="block text-sm font-semibold mb-2 text-gray-700"
                    >
                      Company Name
                    </label>
                    <input
                      id="companyName"
                      {...register("companyName")}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-gray-50/50 hover:bg-white"
                      placeholder="Acme Inc."
                    />
                    {errors.companyName && (
                      <p className="text-red-500 text-sm mt-1">
                        {errors.companyName.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="companyWebsite"
                      className="block text-sm font-medium mb-1"
                    >
                      Company Website <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="companyWebsite"
                      {...register("companyWebsite")}
                      className="w-full px-3 py-2 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="https://company.com"
                      type="url"
                    />
                    {errors.companyWebsite && (
                      <p className="text-red-500 text-sm mt-1">
                        {errors.companyWebsite.message}
                      </p>
                    )}
                    <p className="text-gray-500 text-xs mt-1">
                      We'll research the company for funding status and recent
                      news to optimize your application
                    </p>
                  </div>

                  <div>
                    <label
                      htmlFor="companySize"
                      className="block text-sm font-medium mb-1"
                    >
                      Company Size <span className="text-red-500">*</span>
                    </label>
                    <select
                      id="companySize"
                      {...register("companySize")}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-gray-50/50 hover:bg-white"
                      required
                    >
                      <option value="">Select company size</option>
                      <option value="startup">Startup (1-50)</option>
                      <option value="small">Small (51-200)</option>
                      <option value="medium">Medium (201-1000)</option>
                      <option value="large">Large (1000+)</option>
                    </select>
                    {errors.companySize && (
                      <p className="text-red-500 text-sm mt-1">
                        {errors.companySize.message}
                      </p>
                    )}
                    <p className="text-gray-500 text-xs mt-1">
                      Company size helps us tailor the messaging tone and
                      approach
                    </p>
                  </div>

                  <div>
                    <label
                      htmlFor="roleLevel"
                      className="block text-sm font-medium mb-1"
                    >
                      Role Level <span className="text-red-500">*</span>
                    </label>
                    <select
                      id="roleLevel"
                      {...register("roleLevel")}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-gray-50/50 hover:bg-white"
                      required
                    >
                      <option value="intern">Intern</option>
                      <option value="entry-level">Entry Level</option>
                      <option value="mid-level">Mid Level</option>
                      <option value="senior">Senior</option>
                      <option value="staff">Staff</option>
                      <option value="principal">Principal</option>
                      <option value="vp">VP</option>
                      <option value="cto">CTO</option>
                      <option value="founding-engineer">
                        Founding Engineer
                      </option>
                      <option value="consultant">Consultant</option>
                      <option value="freelance">Freelance</option>
                    </select>
                    {errors.roleLevel && (
                      <p className="text-red-500 text-sm mt-1">
                        {errors.roleLevel.message}
                      </p>
                    )}
                    <p className="text-gray-500 text-xs mt-1">
                      Role level helps us tailor the content tone and
                      expectations
                    </p>
                  </div>

                  <div>
                    <label className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="checkbox"
                        {...register("requiresVisaSponsorship")}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <span className="text-sm font-medium">
                        Requires Visa Sponsorship
                      </span>
                    </label>
                    <p className="text-gray-500 text-xs mt-1 ml-6">
                      If checked, we'll emphasize remote work options and
                      address visa sponsorship considerations in your
                      application
                    </p>
                  </div>

                  <div>
                    <label
                      htmlFor="jobDescription"
                      className="block text-sm font-medium mb-1"
                    >
                      Job Description <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      id="jobDescription"
                      {...register("jobDescription")}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl h-40 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-gray-50/50 hover:bg-white resize-none"
                      placeholder="Paste the job description here..."
                    />
                    {errors.jobDescription && (
                      <p className="text-red-500 text-sm mt-1">
                        {errors.jobDescription.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Output Type
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      <label className="flex items-center space-x-2 p-3 border border-gray-200 rounded-md cursor-pointer hover:bg-gray-50 transition-colors">
                        <input
                          type="radio"
                          value="coverLetter"
                          {...register("outputType")}
                          className="h-4 w-4"
                        />
                        <span>Cover Letter</span>
                      </label>
                      <label className="flex items-center space-x-2 p-3 border border-gray-200 rounded-md cursor-pointer hover:bg-gray-50 transition-colors">
                        <input
                          type="radio"
                          value="resumeOptimization"
                          {...register("outputType")}
                          className="h-4 w-4"
                        />
                        <span>Resume Optimization</span>
                      </label>
                      <label className="flex items-center space-x-2 p-3 border border-gray-200 rounded-md cursor-pointer hover:bg-gray-50 transition-colors">
                        <input
                          type="radio"
                          value="platformMessage"
                          {...register("outputType")}
                          className="h-4 w-4"
                        />
                        <span>Platform Message</span>
                      </label>
                      <label className="flex items-center space-x-2 p-3 border border-gray-200 rounded-md cursor-pointer hover:bg-gray-50 transition-colors">
                        <input
                          type="radio"
                          value="coldEmail"
                          {...register("outputType")}
                          className="h-4 w-4"
                        />
                        <span>Cold Email</span>
                      </label>
                    </div>
                  </div>

                  {outputType === "platformMessage" && (
                    <>
                      <div>
                        <label
                          htmlFor="platform"
                          className="block text-sm font-medium mb-1"
                        >
                          Platform
                        </label>
                        <select
                          id="platform"
                          {...register("platform")}
                          className="w-full px-3 py-2 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        >
                          <option value="linkedin">LinkedIn</option>
                          <option value="twitter">Twitter/X</option>
                          <option value="yc">Y Combinator</option>
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="recruiterProfile"
                          className="block text-sm font-medium mb-1"
                        >
                          Recruiter Profile URL (optional)
                        </label>
                        <input
                          id="recruiterProfile"
                          {...register("recruiterProfile")}
                          className="w-full px-3 py-2 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="https://linkedin.com/in/recruiter-name"
                          type="url"
                        />
                        {errors.recruiterProfile && (
                          <p className="text-red-500 text-sm mt-1">
                            {errors.recruiterProfile.message}
                          </p>
                        )}
                        <p className="text-gray-500 text-xs mt-1">
                          We'll research the recruiter's profile to optimize
                          your message tone and content
                        </p>
                      </div>
                    </>
                  )}

                  {outputType === "coldEmail" && (
                    <div>
                      <label
                        htmlFor="linkedinProfile"
                        className="block text-sm font-medium mb-1"
                      >
                        LinkedIn Profile URL (optional)
                      </label>
                      <input
                        id="linkedinProfile"
                        {...register("linkedinProfile")}
                        className="w-full px-3 py-2 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="https://linkedin.com/in/your-profile"
                        type="url"
                      />
                      {errors.linkedinProfile && (
                        <p className="text-red-500 text-sm mt-1">
                          {errors.linkedinProfile.message}
                        </p>
                      )}
                      <p className="text-gray-500 text-xs mt-1">
                        We'll research your LinkedIn profile to better
                        personalize the cold email approach
                      </p>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isGenerating}
                    className="w-full py-4 px-6 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl hover:from-blue-700 hover:to-blue-800 transition-all duration-200 disabled:from-blue-400 disabled:to-blue-500 font-semibold shadow-lg hover:shadow-xl disabled:shadow-md transform hover:scale-[1.02] disabled:scale-100"
                  >
                    {isGenerating ? (
                      <span className="flex items-center justify-center gap-3">
                        <svg
                          className="animate-spin h-5 w-5 text-white"
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                        >
                          <circle
                            className="opacity-25"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            strokeWidth="4"
                          ></circle>
                          <path
                            className="opacity-75"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                          ></path>
                        </svg>
                        Generating Content...
                      </span>
                    ) : (
                      <span className="flex items-center justify-center gap-2">
                        <svg
                          className="w-5 h-5"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M13 10V3L4 14h7v7l9-11h-7z"
                          />
                        </svg>
                        Generate Content
                      </span>
                    )}
                  </button>
                </form>
              </ProtectedGeneration>
            </SignedIn>

            <SignedOut>
              <div className="text-center py-20 space-y-8">
                <div className="w-16 h-16 mx-auto bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center shadow-lg">
                  <svg
                    className="w-8 h-8 text-white"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                    />
                  </svg>
                </div>
                <div>
                  <h3 className="text-xl font-bold mb-2 text-gray-900">
                    Sign in to get started
                  </h3>
                  <p className="text-gray-600">
                    Create an account to use the Job Application Assistant
                  </p>
                </div>
                <div className="flex justify-center gap-4">
                  <SignInButton mode="modal">
                    <button className="px-8 py-3 rounded-xl bg-gray-100 hover:bg-gray-200 transition-all duration-200 font-medium border border-gray-200 hover:border-gray-300">
                      Sign In
                    </button>
                  </SignInButton>
                  <SignUpButton mode="modal">
                    <button className="px-8 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-blue-700 text-white hover:from-blue-700 hover:to-blue-800 transition-all duration-200 font-medium shadow-lg hover:shadow-xl">
                      Sign Up
                    </button>
                  </SignUpButton>
                </div>
              </div>
            </SignedOut>
          </div>

          <div className="bg-white p-8 rounded-2xl shadow-lg border border-gray-100/50 backdrop-blur-sm">
            <h2 className="text-2xl font-bold mb-8 text-gray-900">
              Generated Content
            </h2>
            {isGenerating ? (
              <div className="text-center py-20 text-gray-500 bg-gradient-to-br from-gray-50 to-gray-100/50 rounded-2xl border border-gray-200/50">
                <div className="flex flex-col items-center justify-center">
                  <div className="w-16 h-16 mb-6 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center shadow-lg">
                    <svg
                      className="animate-spin h-8 w-8 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                  </div>
                  <h3 className="text-lg font-semibold mb-2 text-gray-900">
                    Generating content...
                  </h3>
                  <p className="text-gray-600">This may take a few moments</p>
                </div>
              </div>
            ) : generatedContent ? (
              <div className="prose max-w-none">
                <pre className="whitespace-pre-wrap bg-gradient-to-br from-gray-50 to-gray-100/50 p-6 rounded-2xl text-sm border border-gray-200/50 max-h-[500px] overflow-y-auto font-mono leading-relaxed">
                  {generatedContent}
                </pre>
                <div className="mt-6 flex justify-end gap-4">
                  {isResumeOptimization ? (
                    <>
                      <button
                        onClick={handleCopyResume}
                        className="px-6 py-3 border border-gray-200 rounded-xl hover:bg-gray-50 transition-all duration-200 flex items-center gap-2 font-medium hover:border-gray-300"
                        disabled={isGenerating}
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
                          <rect
                            x="9"
                            y="9"
                            width="13"
                            height="13"
                            rx="2"
                            ry="2"
                          ></rect>
                          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                        </svg>
                        Copy Resume
                      </button>
                      <button
                        onClick={handleSaveResume}
                        className="px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl hover:from-blue-700 hover:to-blue-800 transition-all duration-200 flex items-center gap-2 font-medium shadow-lg hover:shadow-xl"
                        disabled={isGenerating}
                      >
                        {isGenerating ? (
                          <>
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                            Updating...
                          </>
                        ) : (
                          <>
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
                              <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"></path>
                            </svg>
                            Update in Database
                          </>
                        )}
                      </button>
                    </>
                  ) : (
                    <CopyButton content={generatedContent} />
                  )}
                </div>
              </div>
            ) : (
              <div className="text-center py-20 text-gray-500 bg-gradient-to-br from-gray-50 to-gray-100/50 rounded-2xl border border-gray-200/50">
                <div className="w-16 h-16 mx-auto mb-6 bg-gradient-to-br from-gray-400 to-gray-500 rounded-2xl flex items-center justify-center shadow-lg opacity-50">
                  <svg
                    className="w-8 h-8 text-white"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                    />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold mb-2 text-gray-900">
                  Ready to generate content
                </h3>
                <p className="text-gray-600">
                  Fill out the form and click "Generate Content" to get started
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Unsaved Changes Dialog */}
        <UnsavedChangesDialog
          open={showUnsavedDialog}
          onOpenChange={setShowUnsavedDialog}
          onSave={handleDialogSave}
          onDiscard={handleDialogDiscard}
          onCancel={handleDialogCancel}
          isLoading={isGenerating}
        />
      </div>
    </main>
  );
}
