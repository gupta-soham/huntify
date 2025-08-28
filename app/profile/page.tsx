"use client";

import {
  createOrUpdateUser,
  getFullUserProfile,
  getUserProfile,
  parseResumeWithAI,
  updateResumeContent,
  updateUserProfile,
} from "@/app/actions/users";
import { SignedIn, SignedOut, useUser } from "@/components/AuthWrapper";
import ErrorBoundary from "@/components/ErrorBoundary";
import ResumePdfDownload from "@/components/ResumePdfDownload";
import ProfileEditDialog from "@/components/profile/ProfileEditDialog";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import type { User } from "@/lib/db/schema";
import type { ProfileUpdateData, UserProfile } from "@/lib/types/profile";
// import {
//   RedirectToSignIn,
//   UserProfile as ClerkUserProfile,
// } from "@clerk/nextjs";
import { ProfileSkeleton } from "@/components/ui/skeleton";
import { RedirectToSignIn } from "@clerk/nextjs";
import {
  Calendar as CalendarIcon,
  Check,
  Copy,
  Edit,
  FileText,
  Plus,
  Save,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import ProfileSections from "./ProfileSections";

// Date formatting utilities
const formatDateToDisplay = (dateString: string): string => {
  if (!dateString || typeof dateString !== "string") return "";

  try {
    const [year, month] = dateString.split("-");
    if (!year || !month) return "";

    const yearNum = parseInt(year);
    const monthNum = parseInt(month) - 1;

    if (isNaN(yearNum) || isNaN(monthNum) || monthNum < 0 || monthNum > 11) {
      return "";
    }

    const date = new Date(yearNum, monthNum);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
    });
  } catch (error) {
    console.warn("Error formatting date for display:", error);
    return "";
  }
};

const formatDateToStorage = (date: Date): string => {
  try {
    if (!date || !(date instanceof Date) || isNaN(date.getTime())) {
      return "";
    }

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    return `${year}-${month}`;
  } catch (error) {
    console.warn("Error formatting date for storage:", error);
    return "";
  }
};

const parseDateFromStorage = (dateString: string): Date | undefined => {
  if (!dateString || typeof dateString !== "string") return undefined;

  try {
    const [year, month] = dateString.split("-");
    if (!year || !month) return undefined;

    const yearNum = parseInt(year);
    const monthNum = parseInt(month) - 1;

    if (isNaN(yearNum) || isNaN(monthNum) || monthNum < 0 || monthNum > 11) {
      return undefined;
    }

    const date = new Date(yearNum, monthNum, 1);
    return isNaN(date.getTime()) ? undefined : date;
  } catch (error) {
    console.warn("Error parsing date from storage:", error);
    return undefined;
  }
};

// DatePicker component
interface DatePickerProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  allowFuture?: boolean;
  disabled?: boolean;
}

const DatePicker = ({
  value,
  onChange,
  placeholder = "Select date",
  allowFuture = true,
  disabled = false,
}: DatePickerProps) => {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const selectedDate = parseDateFromStorage(value);
  const today = new Date();

  const handleSelect = (date: Date | undefined) => {
    if (date) {
      onChange(formatDateToStorage(date));
      setOpen(false);
    }
  };

  const disabledDays = !allowFuture ? { after: today } : undefined;

  // Don't render until mounted to prevent hydration mismatch
  if (!mounted) {
    return (
      <Button
        variant="outline"
        className="w-full justify-start text-left font-normal"
        disabled={true}
      >
        <CalendarIcon className="mr-2 h-4 w-4" />
        {placeholder}
      </Button>
    );
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className="w-full justify-start text-left font-normal"
          disabled={disabled}
        >
          <CalendarIcon className="mr-2 h-4 w-4" />
          {value ? formatDateToDisplay(value) : placeholder}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="single"
          selected={selectedDate}
          onSelect={handleSelect}
          disabled={disabledDays}
          initialFocus
        />
      </PopoverContent>
    </Popover>
  );
};

export default function Profile() {
  const { user, isSignedIn } = useUser();
  const [userProfile, setUserProfile] = useState<User | null>(null);
  const [fullProfile, setFullProfile] = useState<UserProfile | null>(null);
  const [resumeContent, setResumeContent] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [copySuccess, setCopySuccess] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"idle" | "success" | "error">(
    "idle"
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"profile" | "resume">("profile");
  const [editingSection, setEditingSection] = useState<string | null>(null);
  const [editFormData, setEditFormData] = useState<any>({});
  const [isParsing, setIsParsing] = useState(false);
  const [parseMessage, setParseMessage] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  // Load user profile on component mount
  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    let abortController: AbortController | null = null;

    const loadUserProfile = async () => {
      if (!isSignedIn || !mounted) {
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        setErrorMessage(null);
        abortController = new AbortController();

        // Add timeout for the operation
        const timeoutId = setTimeout(() => {
          if (abortController) {
            abortController.abort();
          }
        }, 30000); // 30 second timeout

        // Ensure user exists in database
        await createOrUpdateUser();

        // Check if operation was aborted
        if (abortController.signal.aborted) {
          return;
        }

        // Get basic user profile
        const profile = await getUserProfile();
        if (abortController.signal.aborted) {
          return;
        }
        setUserProfile(profile);

        // Get full structured profile
        const fullProfileData = await getFullUserProfile();
        if (abortController.signal.aborted) {
          return;
        }
        setFullProfile(fullProfileData);

        // Only set resume content if we have it and we're not already editing
        if (profile?.resumeContent && !resumeContent && !isEditing) {
          setResumeContent(profile.resumeContent);
        }

        clearTimeout(timeoutId);
      } catch (error) {
        if (abortController?.signal.aborted) {
          return; // Don't set error if operation was aborted
        }

        console.error("Error loading user profile:", error);

        // Provide more specific error messages
        let errorMsg = "Failed to load user profile";
        if (error instanceof Error) {
          if (
            error.message.includes("network") ||
            error.message.includes("fetch")
          ) {
            errorMsg =
              "Network error: Unable to connect to server. Please check your internet connection.";
          } else if (error.message.includes("timeout")) {
            errorMsg =
              "Request timeout: The server is taking too long to respond. Please try again.";
          } else if (error.message.includes("auth")) {
            errorMsg =
              "Authentication error: Please sign out and sign back in.";
          } else {
            errorMsg = `Failed to load user profile: ${error.message}`;
          }
        }

        setErrorMessage(errorMsg);
        setSaveStatus("error");
      } finally {
        if (!abortController?.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    loadUserProfile();

    // Cleanup function
    return () => {
      if (abortController) {
        abortController.abort();
      }
    };
  }, [isSignedIn, mounted]);

  // Don't render anything until mounted to prevent hydration mismatch
  if (!mounted) {
    return null;
  }

  // Redirect if not signed in
  if (!isSignedIn) {
    return <RedirectToSignIn />;
  }

  // Show loading state while fetching user profile
  if (isLoading) {
    return <ProfileSkeleton />;
  }

  // Handle resume content update
  const handleSaveResume = async () => {
    if (!isSignedIn || !user) {
      setErrorMessage("You must be signed in to save your resume.");
      setSaveStatus("error");
      return;
    }

    try {
      setIsSaving(true);
      setErrorMessage(null);

      const updatedUser = await updateResumeContent(resumeContent);
      setUserProfile(updatedUser);

      // Refresh full profile data after resume update
      const fullProfileData = await getFullUserProfile();
      setFullProfile(fullProfileData);

      setIsEditing(false);
      setSaveStatus("success");
      setTimeout(() => setSaveStatus("idle"), 3000);
    } catch (error) {
      console.error("Error saving resume:", error);
      const errorMsg =
        error instanceof Error
          ? `Failed to save resume: ${error.message}`
          : "Failed to save resume. Please try again.";
      setErrorMessage(errorMsg);
      setSaveStatus("error");
    } finally {
      setIsSaving(false);
    }
  };

  // Initialize resume content from profile
  const handleEditResume = () => {
    setResumeContent(userProfile?.resumeContent || "");
    setIsEditing(true);
  };

  // Copy resume to clipboard
  const copyToClipboard = async () => {
    try {
      if (!userProfile?.resumeContent) {
        setErrorMessage("No resume content to copy");
        return;
      }
      await navigator.clipboard.writeText(userProfile.resumeContent);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    } catch (error) {
      console.error("Failed to copy to clipboard:", error);
      setErrorMessage("Failed to copy to clipboard");
      setSaveStatus("error");
    }
  };

  // Handle profile section editing
  const handleEditSection = (section: string, data: any) => {
    setEditingSection(section);

    // Initialize form data based on section type
    if (section === "personalInfo") {
      setEditFormData({
        phone: data.phone || "",
        location: data.location || "",
        professionalSummary: fullProfile?.professionalSummary || "",
      });
    } else {
      // For array-based sections (skills, experience, education, projects)
      setEditFormData(Array.isArray(data) ? data : []);
    }
  };

  const handleSaveSection = async () => {
    if (!editingSection) return;

    try {
      setIsSaving(true);
      setErrorMessage(null);
      let updateData: ProfileUpdateData = {};

      // Format data based on section type
      if (editingSection === "personalInfo") {
        // Validate professional summary is not empty
        if (
          !editFormData.professionalSummary ||
          editFormData.professionalSummary.trim() === ""
        ) {
          setErrorMessage("Professional summary cannot be empty");
          setSaveStatus("error");
          setIsSaving(false);
          return;
        }

        // Only allow updates to phone, location and professional summary
        updateData = {
          phone: editFormData.phone || "",
          location: editFormData.location || "",
          professionalSummary: editFormData.professionalSummary.trim(),
        };
      } else if (editingSection === "skills") {
        updateData = {
          skills: editFormData.filter(
            (skill: any) => skill?.name?.trim() !== ""
          ),
        };
      } else if (editingSection === "experience") {
        updateData = {
          experience: editFormData.filter(
            (exp: any) =>
              exp?.company?.trim() !== "" && exp?.position?.trim() !== ""
          ),
        };
      } else if (editingSection === "education") {
        updateData = {
          education: editFormData.filter(
            (edu: any) =>
              edu?.institution?.trim() !== "" && edu?.degree?.trim() !== ""
          ),
        };
      } else if (editingSection === "projects") {
        updateData = {
          projects: editFormData.filter(
            (project: any) => project?.name?.trim() !== ""
          ),
        };
      }

      await updateUserProfile(updateData);
      // Refresh full profile after update
      const fullProfileData = await getFullUserProfile();
      setFullProfile(fullProfileData);
      setEditingSection(null);
      setSaveStatus("success");
      setTimeout(() => setSaveStatus("idle"), 2000);
    } catch (error) {
      console.error("Error updating profile section:", error);
      const errorMsg =
        error instanceof Error
          ? `Failed to update ${editingSection}: ${error.message}`
          : `Failed to update profile section: ${editingSection}`;
      setErrorMessage(errorMsg);
      setSaveStatus("error");
    } finally {
      setIsSaving(false);
    }
  };

  // Handle AI parsing of resume
  const handleParseWithAI = async () => {
    if (!isSignedIn || !user) {
      setErrorMessage("You must be signed in to use this feature.");
      setSaveStatus("error");
      return;
    }

    try {
      setIsParsing(true);
      setErrorMessage(null);
      setParseMessage(null);

      // Parse resume content with AI
      const parseResult = await parseResumeWithAI();

      // If parseResult contains profile data, update user profile
      if (parseResult && parseResult.success) {
        setParseMessage(parseResult.message || "Resume parsed successfully!");
        setSaveStatus("success");
        setTimeout(() => setSaveStatus("idle"), 3000);

        // Refresh full profile data
        const fullProfileData = await getFullUserProfile();
        setFullProfile(fullProfileData);
      } else {
        const errorMsg =
          parseResult?.message || "Failed to parse resume. Please try again.";
        setErrorMessage(errorMsg);
        setSaveStatus("error");
      }
    } catch (error) {
      console.error("Error parsing resume:", error);
      const errorMsg =
        error instanceof Error
          ? `Failed to parse resume: ${error.message}`
          : "Failed to parse resume. Please try again.";
      setErrorMessage(errorMsg);
      setSaveStatus("error");
    } finally {
      setIsParsing(false);
    }
  };

  return (
    <ErrorBoundary>
      <main className="min-h-screen p-6 md:p-12 bg-gray-50/50 dark:bg-gray-900/50">
        <div className="max-w-4xl mx-auto">
          <SignedIn>
            {/* Show error message if there's a global error */}
            {saveStatus === "error" && errorMessage && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">
                <div className="flex items-start gap-2">
                  <X size={16} className="text-red-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-medium">Error</p>
                    <p className="text-sm mt-1">{errorMessage}</p>
                  </div>
                </div>
              </div>
            )}

            <header className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-8">
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                Your Profile
              </h1>
              <div className="flex gap-3">
                <Button asChild variant="outline">
                  <Link href="/dashboard">Dashboard</Link>
                </Button>
                <Button asChild>
                  <Link href="/">
                    <Plus size={16} />
                    New Application
                  </Link>
                </Button>
              </div>
            </header>
            <Card className="mb-8 border-0 shadow-sm bg-white/50 dark:bg-gray-800/50">
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  {user?.imageUrl ? (
                    <Image
                      src={user.imageUrl}
                      width={30}
                      height={30}
                      alt="Profile"
                      className="w-16 h-16 rounded-full border-2 border-white dark:border-gray-700 shadow-sm"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white text-xl font-semibold shadow-sm">
                      {user?.fullName?.charAt(0) ||
                        user?.firstName?.charAt(0) ||
                        "U"}
                    </div>
                  )}
                  <div>
                    <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                      {user?.fullName || user?.firstName || "User"}
                    </h2>
                    <p className="text-gray-500 dark:text-gray-400">
                      {user?.primaryEmailAddress?.emailAddress || "No email"}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Tabs
              value={activeTab}
              onValueChange={(value) =>
                setActiveTab(value as "profile" | "resume")
              }
              className="w-full"
            >
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="profile">Profile Details</TabsTrigger>
                <TabsTrigger value="resume">Resume Content</TabsTrigger>
                {/* <TabsTrigger value="billing">Billing</TabsTrigger> */}
              </TabsList>

              <TabsContent value="profile">
                {!userProfile?.resumeContent ? (
                  // No resume content - show blur with message to add resume
                  <div className="relative flex flex-col h-[70vh] min-h-[350px] w-full overflow-hidden">
                    <div className="absolute inset-0 z-0 blur-[2px] pointer-events-none opacity-70 overflow-auto">
                      <div className="min-h-full flex flex-col gap-4 p-2 sm:p-4 md:p-6">
                        <ProfileSections
                          fullProfile={fullProfile}
                          handleEditSection={handleEditSection}
                        />
                      </div>
                    </div>
                    <div className="relative z-10 flex items-center justify-center flex-1 w-full h-full">
                      <Card className="w-full max-w-md mx-auto shadow-xl border-2 border-blue-100">
                        <CardContent className="pt-8 pb-8 text-center">
                          <div className="w-20 h-20 mx-auto mb-6 rounded-full flex items-center justify-center shadow-lg bg-blue-50">
                            <FileText size={32} className="text-blue-500" />
                          </div>
                          <h3 className="text-xl font-bold mb-3 text-gray-900">
                            Add Your Resume
                          </h3>
                          <p className="text-gray-600 mb-6 leading-relaxed">
                            To view your structured profile details, please add
                            your resume content first. We'll help you organize
                            it beautifully.
                          </p>
                          <div className="flex items-center text-center justify-center gap-2">
                            <Button
                              onClick={() => setActiveTab("resume")}
                              size="lg"
                            >
                              <FileText size={18} />
                              Go to Resume Tab
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  </div>
                ) : !fullProfile?.professionalSummary ||
                  fullProfile.professionalSummary.trim() === "" ? (
                  // Has resume content but no professional summary - show AI parsing option
                  <div className="relative flex flex-col h-[70vh] min-h-[350px] w-full overflow-hidden">
                    <div className="absolute inset-0 z-0 blur-[2px] pointer-events-none opacity-70 overflow-auto">
                      <div className="min-h-full flex flex-col gap-4 p-2 sm:p-4 md:p-6">
                        <ProfileSections
                          fullProfile={fullProfile}
                          handleEditSection={handleEditSection}
                        />
                      </div>
                    </div>
                    <div className="relative z-10 flex items-center justify-center flex-1 w-full h-full">
                      <Card className="w-full max-w-md mx-auto shadow-xl border-2 border-blue-100">
                        <CardContent className="pt-8 pb-8 text-center">
                          <div className="w-16 h-16 mx-auto mb-6 bg-gray-100 rounded-full flex items-center justify-center">
                            <svg
                              className="w-8 h-8 text-gray-600"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
                              />
                            </svg>
                          </div>
                          <h3 className="text-xl font-semibold mb-3 text-gray-900">
                            Parse Resume with AI
                          </h3>
                          <p className="text-gray-600 mb-6 leading-relaxed">
                            Use AI to automatically extract and structure your
                            profile information from your resume. This will
                            organize your data into easy-to-manage sections.
                          </p>
                          {parseMessage && (
                            <div className="mb-6 p-4 bg-green-50 border border-green-200 text-green-700 rounded-lg text-sm">
                              <div className="flex items-center gap-2">
                                <Check size={16} className="text-green-500" />
                                {parseMessage}
                              </div>
                            </div>
                          )}
                          {saveStatus === "error" && errorMessage && (
                            <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
                              <div className="flex items-center gap-2">
                                <X size={16} className="text-red-500" />
                                {errorMessage}
                              </div>
                            </div>
                          )}
                          <div className="flex items-center text-center justify-center gap-2">
                            <Button
                              onClick={handleParseWithAI}
                              disabled={isParsing}
                              size="lg"
                            >
                              {isParsing ? (
                                <>
                                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                  Parsing Resume...
                                </>
                              ) : (
                                <>
                                  <svg
                                    className="w-4 h-4"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeWidth={2}
                                      d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
                                    />
                                  </svg>
                                  Parse with AI
                                </>
                              )}
                            </Button>
                          </div>
                          <p className="text-xs text-gray-500 mt-4">
                            This process may take a few seconds to complete
                          </p>
                        </CardContent>
                      </Card>
                    </div>
                  </div>
                ) : (
                  // Has parsed data - show actual profile content
                  <div className="space-y-8">
                    <ProfileSections
                      fullProfile={fullProfile}
                      handleEditSection={handleEditSection}
                    />
                  </div>
                )}
              </TabsContent>

              <TabsContent value="resume">
                <Card>
                  <CardHeader>
                    <div className="flex flex-col sm:flex-row sm:justify-between items-start sm:items-center gap-3">
                      <div className="flex items-center gap-2">
                        <FileText size={20} className="text-blue-600" />
                        <CardTitle>Your Resume</CardTitle>
                      </div>
                      {!isEditing && userProfile?.resumeContent && (
                        <div className="flex flex-wrap gap-2 w-full sm:w-auto justify-center sm:justify-end">
                          <Button asChild size="sm">
                            <Link href="/resume/tailor">
                              <FileText size={16} />
                              Tailor Resume
                            </Link>
                          </Button>
                          <Button
                            variant={copySuccess ? "default" : "secondary"}
                            size="sm"
                            onClick={copyToClipboard}
                            className="flex items-center gap-1.5"
                          >
                            {copySuccess ? (
                              <Check size={16} />
                            ) : (
                              <Copy size={16} />
                            )}
                            {copySuccess ? "Copied!" : "Copy"}
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={handleEditResume}
                            className="flex items-center gap-1.5"
                          >
                            <Edit size={16} />
                            Edit
                          </Button>
                        </div>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent>
                    {isEditing ? (
                      <div>
                        <Textarea
                          value={resumeContent}
                          onChange={(e) => setResumeContent(e.target.value)}
                          className="w-full h-64 sm:h-96 font-mono text-sm resize-y"
                          placeholder="Paste your resume content here (LaTeX format supported)"
                        />
                        <div className="mt-4">
                          {saveStatus === "error" && (
                            <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-md flex items-start gap-2">
                              <span className="text-red-500 mt-0.5">⚠️</span>
                              <span>
                                {errorMessage ||
                                  "Failed to save resume. Please try again."}
                              </span>
                            </div>
                          )}
                          {saveStatus === "success" && (
                            <div className="mb-4 p-3 bg-green-50 border border-green-200 text-green-700 rounded-md flex items-start gap-2">
                              <span className="text-green-500 mt-0.5">✓</span>
                              <span>
                                Resume saved successfully! Profile data has been
                                updated.
                              </span>
                            </div>
                          )}
                          <div className="flex flex-col sm:flex-row justify-end gap-4">
                            <Button
                              variant="outline"
                              onClick={() => setIsEditing(false)}
                              disabled={isSaving}
                            >
                              Cancel
                            </Button>
                            <Button
                              onClick={handleSaveResume}
                              disabled={isSaving}
                              className="flex items-center gap-1.5"
                            >
                              <Save size={16} />
                              {isSaving ? "Saving..." : "Save Resume"}
                            </Button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div>
                        {userProfile?.resumeContent ? (
                          <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-md whitespace-pre-wrap font-mono text-sm text-gray-900 dark:text-white h-64 sm:h-96 overflow-y-auto border border-gray-100 dark:border-gray-600">
                            {userProfile.resumeContent}
                          </div>
                        ) : (
                          <div className="text-center py-12 sm:py-16 bg-gray-50 dark:bg-gray-700 rounded-lg border border-gray-100 dark:border-gray-600">
                            <p className="text-gray-500 dark:text-gray-400 mb-4">
                              No resume content saved yet
                            </p>
                            <Button
                              onClick={handleEditResume}
                              className="flex items-center gap-1.5 mx-auto"
                            >
                              <Edit size={16} />
                              Add your resume
                            </Button>
                          </div>
                        )}
                      </div>
                    )}
                    {!isEditing && userProfile?.resumeContent && (
                      <div className="mt-4 flex justify-center sm:justify-end">
                        <ResumePdfDownload
                          resumeContent={userProfile.resumeContent}
                          fileName={`${
                            user?.fullName || user?.firstName || "resume"
                          }.pdf`}
                        />
                      </div>
                    )}
                    <div className="mt-6 text-sm text-muted-foreground bg-blue-50 dark:bg-blue-900 p-4 rounded-md border border-blue-100 dark:border-blue-800">
                      <p className="flex items-start gap-2">
                        <span className="text-blue-500 dark:text-blue-300 mt-0.5">
                          ℹ️
                        </span>
                        <span>
                          Your resume will be automatically parsed to extract
                          structured profile data. We support only LaTeX format
                          for resumes. Changes to your resume will update your
                          resume.
                        </span>
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Billing Tab */}
              {/* <TabsContent value="billing">
              <Card>
                <CardHeader>
                  <CardTitle>Subscription & Billing</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <h3 className="font-medium text-blue-900 mb-2">
                        Manage Your Subscription
                      </h3>
                      <p className="text-sm text-blue-700 mb-4">
                        View and manage your subscription plan, billing
                        information and payment methods.
                      </p>
                    </div>

                    <div className="border rounded-lg overflow-hidden">
                      <ClerkUserProfile
                        appearance={{
                          elements: {
                            rootBox: "w-full",
                            card: "shadow-none border-0",
                            navbar: "hidden",
                            pageScrollBox: "p-0",
                            page: "bg-transparent",
                          },
                        }}
                        routing="hash"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent> */}
            </Tabs>

            <ProfileEditDialog
              open={!!editingSection}
              section={editingSection ?? ""}
              formData={editFormData}
              setFormData={setEditFormData}
              onClose={() => setEditingSection(null)}
              onSave={handleSaveSection}
              isSaving={isSaving}
            />
          </SignedIn>

          <SignedOut>
            <div className="text-center py-16 bg-white rounded-lg shadow-sm border border-gray-100">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                Sign in to view your profile
              </h2>
              <p className="text-gray-600 mb-6 max-w-md mx-auto">
                You need to be signed in to access your profile and resume
                content.
              </p>
              <RedirectToSignIn />
            </div>
          </SignedOut>
        </div>
      </main>
    </ErrorBoundary>
  );
}
