import { NextRequest, NextResponse } from "next/server";
import { validateAllEnvVariables } from "@/lib/env-validation";

/**
 * API endpoint to check environment configuration
 * @returns Response object with environment validation results
 */
export async function GET() {
    // Only allow this endpoint in development mode
    if (process.env.NODE_ENV !== "development") {
        return NextResponse.json(
            { error: "This endpoint is only available in development mode" },
            { status: 403 }
        );
    }

    const validation = validateAllEnvVariables();

    return NextResponse.json(validation);
}