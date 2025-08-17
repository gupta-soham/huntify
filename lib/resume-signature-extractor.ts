/**
 * Resume Signature Extractor
 * Extracts contact information from LaTeX resume content for email signatures
 */

export interface ResumeSignature {
    name?: string;
    email?: string;
    phone?: string;
    location?: string;
    linkedinUrl?: string;
    githubUrl?: string;
}

/**
 * Extract contact signature details from LaTeX resume content
 * @param resumeContent - LaTeX formatted resume content
 * @returns ResumeSignature object with extracted contact details
 */
export function extractResumeSignature(resumeContent: string): ResumeSignature {
    if (!resumeContent || resumeContent.trim() === '') {
        return {};
    }

    const signature: ResumeSignature = {};

    try {
        // Extract name - usually in \name{} or \author{} or first occurrence of a capitalized name pattern
        const namePatterns = [
            /\\name\s*\{([^}]+)\}/i,
            /\\author\s*\{([^}]+)\}/i,
            /\\textbf\s*\{([A-Z][a-z]+ [A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)\}/,
            /\\large\s*\{([A-Z][a-z]+ [A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)\}/,
            /\\huge\s*\{([A-Z][a-z]+ [A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)\}/,
            // Look for capitalized names at the beginning of document
            /\\begin\{document\}[\s\S]*?([A-Z][a-z]+ [A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)/
        ];

        for (const pattern of namePatterns) {
            const match = resumeContent.match(pattern);
            if (match && match[1]) {
                const extractedName = match[1].trim();
                // Validate it's a reasonable name (not too long, not all caps, etc.)
                if (extractedName.length > 2 && extractedName.length < 50 &&
                    !extractedName.match(/^[A-Z\s]+$/) &&
                    extractedName.match(/^[A-Za-z\s\-\.]+$/)) {
                    signature.name = extractedName;
                    break;
                }
            }
        }

        // Extract email
        const emailPattern = /([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/g;
        const emailMatch = resumeContent.match(emailPattern);
        if (emailMatch && emailMatch[0]) {
            signature.email = emailMatch[0];
        }

        // Extract phone number
        const phonePatterns = [
            /(\+?1?[-.\s]?\(?[0-9]{3}\)?[-.\s]?[0-9]{3}[-.\s]?[0-9]{4})/g,
            /(\+?[0-9]{1,3}[-.\s]?\(?[0-9]{3,4}\)?[-.\s]?[0-9]{3,4}[-.\s]?[0-9]{3,4})/g
        ];

        for (const pattern of phonePatterns) {
            const phoneMatch = resumeContent.match(pattern);
            if (phoneMatch && phoneMatch[0]) {
                signature.phone = phoneMatch[0].trim();
                break;
            }
        }

        // Extract location (city, state or city, country)
        const locationPatterns = [
            /([A-Z][a-z]+,\s*[A-Z]{2}(?:\s+[0-9]{5})?)/g, // City, ST or City, ST ZIP
            /([A-Z][a-z]+,\s*[A-Z][a-z]+)/g, // City, Country
            /\\location\s*\{([^}]+)\}/i,
            /\\address\s*\{([^}]+)\}/i
        ];

        for (const pattern of locationPatterns) {
            const locationMatch = resumeContent.match(pattern);
            if (locationMatch && locationMatch[1]) {
                const extractedLocation = locationMatch[1].trim();
                if (extractedLocation.length > 3 && extractedLocation.length < 50) {
                    signature.location = extractedLocation;
                    break;
                }
            }
        }

        // Extract LinkedIn URL
        const linkedinPattern = /(https?:\/\/)?(www\.)?linkedin\.com\/in\/[a-zA-Z0-9\-]+\/?/g;
        const linkedinMatch = resumeContent.match(linkedinPattern);
        if (linkedinMatch && linkedinMatch[0]) {
            let linkedinUrl = linkedinMatch[0];
            if (!linkedinUrl.startsWith('http')) {
                linkedinUrl = 'https://' + linkedinUrl;
            }
            signature.linkedinUrl = linkedinUrl;
        }

        // Extract GitHub URL
        const githubPattern = /(https?:\/\/)?(www\.)?github\.com\/[a-zA-Z0-9\-]+\/?/g;
        const githubMatch = resumeContent.match(githubPattern);
        if (githubMatch && githubMatch[0]) {
            let githubUrl = githubMatch[0];
            if (!githubUrl.startsWith('http')) {
                githubUrl = 'https://' + githubUrl;
            }
            signature.githubUrl = githubUrl;
        }

    } catch (error) {
        console.warn('Error extracting resume signature:', error);
    }

    return signature;
}

/**
 * Format signature for email use
 * @param signature - ResumeSignature object
 * @returns Formatted signature string
 */
export function formatEmailSignature(signature: ResumeSignature): string {
    const parts: string[] = [];

    if (signature.name) {
        parts.push(signature.name);
    }

    if (signature.phone) {
        parts.push(signature.phone);
    }

    if (signature.email) {
        parts.push(signature.email);
    }

    if (signature.linkedinUrl) {
        parts.push(signature.linkedinUrl);
    }

    return parts.join('\n');
}

/**
 * Get recruiter greeting from profile research
 * @param profileResearch - JSON string of profile research
 * @returns Appropriate greeting (Dear [Name] or Dear Sir/Madam)
 */
export function getRecruiterGreeting(profileResearch?: string): string {
    if (!profileResearch || profileResearch === "No profile research available.") {
        return "Dear Sir/Madam";
    }

    try {
        const research = JSON.parse(profileResearch);

        // Check if we have a recruiter name from the research
        if (research.name && typeof research.name === 'string' && research.name.trim().length > 0) {
            const recruiterName = research.name.trim();
            // Validate it looks like a real name
            if (recruiterName.match(/^[A-Za-z\s\-\.]+$/) && recruiterName.length > 1 && recruiterName.length < 50) {
                // Extract first name if full name is provided
                const firstName = recruiterName.split(' ')[0];
                return `Dear ${firstName}`;
            }
        }
    } catch (error) {
        console.warn('Error parsing profile research for recruiter greeting:', error);
    }

    return "Dear Sir/Madam";
}
