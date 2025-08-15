"use client";

import { useState } from "react";
import { FileDown } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface ResumePdfDownloadProps {
  resumeContent?: string;
  fileName?: string;
}

export default function ResumePdfDownload({}: ResumePdfDownloadProps = {}) {
  const [showDialog, setShowDialog] = useState(false);

  const handleDownload = () => {
    setShowDialog(true);
  };

  return (
    <>
      <button
        onClick={handleDownload}
        className="px-3 py-1.5 rounded-md transition-colors flex items-center gap-1.5 text-sm bg-blue-600 text-white hover:bg-blue-700"
      >
        <FileDown size={16} />
        Download PDF
      </button>

      <AlertDialog open={showDialog} onOpenChange={setShowDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>PDF Download Coming Soon!</AlertDialogTitle>
            <AlertDialogDescription>
              We're working hard to bring you PDF export functionality. This
              feature will be available soon!
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction onClick={() => setShowDialog(false)}>
              Got it
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
