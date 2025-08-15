import { NextRequest, NextResponse } from "next/server";
import { searchWeb } from '@/lib/web-search';

export async function GET(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const query = searchParams.get('q');

        if (!query) {
            return NextResponse.json({ error: "Query parameter 'q' is required" }, { status: 400 });
        }

        const searchResults = await searchWeb(query);

        return new Response(searchResults, {
            headers: { 'Content-Type': 'text/plain' }
        });

    } catch (error) {
        console.error('Web search error:', error);
        return NextResponse.json({ error: "Search failed" }, { status: 500 });
    }
}