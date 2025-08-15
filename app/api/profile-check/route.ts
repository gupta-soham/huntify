import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { getProfileSummary } from "@/lib/profile-service";

export async function GET() {
    try {
        const { userId } = await auth();

        if (!userId) {
            return NextResponse.json({
                isComplete: false,
                profile: null
            });
        }

        const profile = await getProfileSummary();
        const isComplete = !!(profile?.professionalSummary && profile?.name && profile?.email);

        return NextResponse.json({
            isComplete,
            profile
        });
    } catch (error) {
        console.error("Profile check error:", error);
        return NextResponse.json({
            isComplete: false,
            profile: null
        });
    }
}