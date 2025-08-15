/**
 * Environment variable validation utilities
 * Validates required environment variables for the application
 */

export interface EnvValidationResult {
    isValid: boolean;
    message: string;
    missingVariables: string[];
}

/**
 * Required environment variables for the application
 */
const REQUIRED_ENV_VARIABLES = {
    // Database
    DATABASE_URL: {
        description: 'Neon PostgreSQL connection string',
        required: true,
        validate: (value: string) => value.startsWith('postgresql://') || value.startsWith('postgres://'),
        errorMessage: 'DATABASE_URL must be a valid PostgreSQL connection string'
    },

    // Clerk Authentication
    NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: {
        description: 'Clerk publishable key',
        required: true,
        validate: (value: string) => value.startsWith('pk_'),
        errorMessage: 'NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY must start with pk_'
    },

    CLERK_SECRET_KEY: {
        description: 'Clerk secret key',
        required: true,
        validate: (value: string) => value.startsWith('sk_'),
        errorMessage: 'CLERK_SECRET_KEY must start with sk_'
    },

    CLERK_WEBHOOK_SECRET: {
        description: 'Clerk webhook secret for secure webhook handling',
        required: true,
        validate: (value: string) => value.startsWith('whsec_'),
        errorMessage: 'CLERK_WEBHOOK_SECRET must start with whsec_'
    },

    // Google AI
    GOOGLE_API_KEY: {
        description: 'Google Gemini API key for AI features',
        required: true,
        validate: (value: string) => value.length > 10, // Basic length check
        errorMessage: 'GOOGLE_API_KEY must be a valid Google API key'
    },
} as const;

/**
 * Optional environment variables with defaults
 */
const OPTIONAL_ENV_VARIABLES = {
    NODE_ENV: {
        description: 'Node environment',
        default: 'development',
        validate: (value: string) => ['development', 'production', 'test'].includes(value)
    },

    DIRECT_URL: {
        description: 'Direct database URL for migrations',
        default: null
    },

    BYPASS_AUTH: {
        description: 'Bypass authentication in development',
        default: 'false',
        validate: (value: string) => ['true', 'false'].includes(value.toLowerCase())
    },

    HEALTH_CHECK_URL: {
        description: 'Health check endpoint URL',
        default: 'http://localhost:3000/api/health'
    },

    DEPLOYMENT_PLATFORM: {
        description: 'Deployment platform',
        default: 'vercel',
        validate: (value: string) => ['vercel', 'docker', 'standalone'].includes(value)
    },

    NEXT_TELEMETRY_DISABLED: {
        description: 'Disable Next.js telemetry',
        default: '1'
    }
} as const;

/**
 * Validate a single environment variable
 */
export function validateEnvVariable(name: string): {
    isValid: boolean;
    message: string;
    value?: string;
} {
    const value = process.env[name];

    // Check if it's a required variable
    if (name in REQUIRED_ENV_VARIABLES) {
        const config = REQUIRED_ENV_VARIABLES[name as keyof typeof REQUIRED_ENV_VARIABLES];

        if (!value) {
            return {
                isValid: false,
                message: `Missing required environment variable: ${name} (${config.description})`
            };
        }

        if (config.validate && !config.validate(value)) {
            return {
                isValid: false,
                message: config.errorMessage || `Invalid value for ${name}`
            };
        }

        return {
            isValid: true,
            message: `${name} is valid`,
            value: value
        };
    }

    // Check if it's an optional variable
    if (name in OPTIONAL_ENV_VARIABLES) {
        const config = OPTIONAL_ENV_VARIABLES[name as keyof typeof OPTIONAL_ENV_VARIABLES];
        const finalValue = value || config.default;

        if ('validate' in config && config.validate && finalValue && !config.validate(finalValue)) {
            return {
                isValid: false,
                message: `Invalid value for optional variable ${name}`
            };
        }

        return {
            isValid: true,
            message: `${name} is valid (${finalValue ? 'set' : 'using default'})`,
            value: finalValue || undefined
        };
    }

    return {
        isValid: true,
        message: `${name} is not a tracked environment variable`,
        value: value
    };
}

/**
 * Validate all required environment variables
 */
export function validateAllEnvVariables(): EnvValidationResult {
    const missingVariables: string[] = [];
    const invalidVariables: string[] = [];
    const messages: string[] = [];

    // Validate required variables
    for (const [name, config] of Object.entries(REQUIRED_ENV_VARIABLES)) {
        const value = process.env[name];

        if (!value) {
            missingVariables.push(name);
            messages.push(`❌ Missing: ${name} (${config.description})`);
            continue;
        }

        if (config.validate && !config.validate(value)) {
            invalidVariables.push(name);
            messages.push(`❌ Invalid: ${name} - ${config.errorMessage}`);
            continue;
        }

        messages.push(`✅ Valid: ${name}`);
    }

    // Validate optional variables that are set
    for (const [name, config] of Object.entries(OPTIONAL_ENV_VARIABLES)) {
        const value = process.env[name];

        if (value && 'validate' in config && config.validate && !config.validate(value)) {
            invalidVariables.push(name);
            messages.push(`❌ Invalid: ${name} (optional) - Invalid value`);
            continue;
        }

        if (value) {
            messages.push(`✅ Valid: ${name} (optional)`);
        } else if (config.default) {
            messages.push(`ℹ️ Default: ${name} = ${config.default}`);
        }
    }

    const isValid = missingVariables.length === 0 && invalidVariables.length === 0;

    let message = '';
    if (isValid) {
        message = `All environment variables are valid (${Object.keys(REQUIRED_ENV_VARIABLES).length} required, ${Object.keys(OPTIONAL_ENV_VARIABLES).length} optional)`;
    } else {
        const issues = [...missingVariables, ...invalidVariables];
        message = `Environment validation failed: ${issues.length} issue(s) found`;
    }

    return {
        isValid,
        message,
        missingVariables: [...missingVariables, ...invalidVariables]
    };
}

/**
 * Get environment validation details for debugging
 */
export function getEnvValidationDetails() {
    const validation = validateAllEnvVariables();
    const details: Record<string, any> = {};

    // Add required variables status
    for (const name of Object.keys(REQUIRED_ENV_VARIABLES)) {
        const result = validateEnvVariable(name);
        details[name] = {
            type: 'required',
            isValid: result.isValid,
            message: result.message,
            isSet: !!process.env[name]
        };
    }

    // Add optional variables status
    for (const name of Object.keys(OPTIONAL_ENV_VARIABLES)) {
        const result = validateEnvVariable(name);
        details[name] = {
            type: 'optional',
            isValid: result.isValid,
            message: result.message,
            isSet: !!process.env[name],
            value: result.value
        };
    }

    return {
        summary: validation,
        details
    };
}

/**
 * Environment validation middleware helper
 */
export function createEnvValidationMiddleware() {
    return () => {
        const validation = validateAllEnvVariables();

        if (!validation.isValid) {
            console.error('🚨 Environment Validation Failed:');
            console.error(`   ${validation.message}`);
            console.error('   Missing/Invalid variables:');
            validation.missingVariables.forEach(variable => {
                console.error(`   - ${variable}`);
            });
            console.error('');
            console.error('💡 Check your .env file and compare with .env.example');

            // In production, we should fail hard
            if (process.env.NODE_ENV === 'production') {
                throw new Error(`Environment validation failed: ${validation.message}`);
            }
        } else {
            console.log('✅ Environment variables validated successfully');
        }

        return validation;
    };
}