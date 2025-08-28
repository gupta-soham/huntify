"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertTriangle, RefreshCw } from "lucide-react";

interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
  errorInfo?: React.ErrorInfo;
}

interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallback?: React.ComponentType<{
    error?: Error;
    resetError: () => void;
  }>;
}

class ErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      error,
    };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("ErrorBoundary caught an error:", error, errorInfo);
    this.setState({
      error,
      errorInfo,
    });
  }

  resetError = () => {
    this.setState({ hasError: false, error: undefined, errorInfo: undefined });
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        const Fallback = this.props.fallback;
        return (
          <Fallback error={this.state.error} resetError={this.resetError} />
        );
      }

      return (
        <div className="min-h-screen p-6 md:p-12 bg-gray-50/50 dark:bg-gray-900/50">
          <div className="max-w-2xl mx-auto">
            <Card className="border-red-200 bg-red-50/50">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
                    <AlertTriangle size={20} className="text-red-600" />
                  </div>
                  <div>
                    <CardTitle className="text-red-900">
                      Something went wrong
                    </CardTitle>
                    <p className="text-sm text-red-700 mt-1">
                      An unexpected error occurred while loading your profile
                    </p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="bg-white border border-red-200 rounded-lg p-4">
                  <h4 className="font-medium text-red-900 mb-2">
                    Error Details:
                  </h4>
                  <p className="text-sm text-red-800 font-mono">
                    {this.state.error?.message || "Unknown error occurred"}
                  </p>
                  {process.env.NODE_ENV === "development" &&
                    this.state.error?.stack && (
                      <details className="mt-3">
                        <summary className="text-sm text-red-700 cursor-pointer hover:text-red-900">
                          View stack trace
                        </summary>
                        <pre className="text-xs text-red-600 mt-2 whitespace-pre-wrap">
                          {this.state.error.stack}
                        </pre>
                      </details>
                    )}
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <Button
                    onClick={this.resetError}
                    className="flex items-center gap-2"
                  >
                    <RefreshCw size={16} />
                    Try Again
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => window.location.reload()}
                    className="flex items-center gap-2"
                  >
                    <RefreshCw size={16} />
                    Reload Page
                  </Button>
                </div>

                <div className="text-sm text-gray-600 bg-gray-50 border border-gray-200 rounded-lg p-3">
                  <p className="font-medium mb-1">If this problem persists:</p>
                  <ul className="list-disc list-inside space-y-1 text-xs">
                    <li>Try refreshing the page</li>
                    <li>Check your internet connection</li>
                    <li>Clear your browser cache</li>
                    <li>Contact support if the issue continues</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
