# Easy Hunting - AI-Powered Job Application Assistant

An intelligent job application platform that helps job seekers create tailored, professional content for their applications using AI.

## 🚀 Features

- **AI-Generated Cover Letters** - Tailored to specific job descriptions and companies
- **Resume Optimization** - LaTeX-based resume tailoring for specific job requirements
- **Platform Messages** - Personalized messages for LinkedIn, Twitter/X, and Y Combinator
- **Cold Email Generation** - Professional cold emails for direct outreach
- **Company Research** - Automated research of company funding, size, and recent news
- **Profile Research** - LinkedIn profile analysis for personalized messaging

## 🛠️ Technology Stack

### Framework & Runtime

- **Next.js 15.4.1** with App Router
- **React 19.1.0** with TypeScript 5
- **Node.js** runtime environment

### Database & ORM

- **PostgreSQL** via Neon Database (@neondatabase/serverless)
- **Drizzle ORM** for type-safe database operations
- **Drizzle Kit** for migrations and schema management

### Authentication & Authorization

- **Clerk** (@clerk/nextjs) for user authentication and management
- Middleware-based route protection

### AI & Content Generation

- **Google AI SDK** (@ai-sdk/google) for content generation
- **AI SDK** (ai) for streaming responses
- **Cheerio** for web scraping and company research

### Styling & UI

- **Tailwind CSS 4** for styling
- **Radix UI** components for accessible UI primitives
- **Lucide React** for icons
- **Framer Motion** for animations
- **next-themes** for dark/light mode support

### Forms & Validation

- **React Hook Form** for form management
- **Zod** for schema validation and type safety
- **@hookform/resolvers** for Zod integration

## 🎨 Design System

This project uses a beautiful **modern design system** with:

- **Typography**: Outfit (sans-serif), Lora (serif), and Roboto Mono (monospace)
- **Colors**: Modern OKLCH color space with elegant purple/violet accents
- **Shadows**: Custom shadow system with enhanced depth and visual hierarchy
- **Radius**: 1.25rem border radius for a modern, rounded aesthetic
- **Dark Mode**: Full dark mode support with theme-aware colors

## 🏗️ Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL database (Neon recommended)
- Clerk account for authentication
- Google AI API key

### Installation

1. **Clone the repository**

```bash
git clone <repository-url>
cd easy-hunting
```

2. **Install dependencies**

```bash
npm install
```

3. **Set up environment variables**

```bash
cp .env.example .env
```

Fill in your environment variables:

- `DATABASE_URL` - Neon PostgreSQL connection string
- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` - Clerk public key
- `CLERK_SECRET_KEY` - Clerk secret key
- `CLERK_WEBHOOK_SECRET` - Clerk webhook secret for secure webhook handling
- `GOOGLE_GENERATIVE_AI_API_KEY` - Google AI API key

4. **Set up the database**

```bash
npm run db:generate  # Generate migrations
npm run db:push      # Push schema to database
```

5. **Run the development server**

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the application.

## 📁 Project Structure

```
easy-hunting/
├── app/                    # Next.js App Router pages and API routes
│   ├── actions/           # Server actions for data mutations
│   ├── api/              # API route handlers
│   │   ├── billing/      # Credit management and billing
│   │   ├── generate/     # AI content generation
│   │   ├── webhooks/     # Clerk webhook handlers
│   │   ├── profile-research/ # Profile analysis endpoints
│   │   └── web-search/   # Company research endpoints
│   ├── dashboard/        # Dashboard pages
│   ├── profile/          # User profile management
│   └── resume/           # Resume builder and tailor
├── components/            # Reusable React components
│   ├── ui/               # Base UI components (shadcn/ui style)
│   ├── billing/          # Billing-specific components
│   └── profile/          # Profile-specific components
├── lib/                   # Utility functions and services
│   ├── billing/          # Credit management and subscription logic
│   ├── db/               # Database schema and utilities
│   ├── auth/             # Authentication utilities
│   ├── latex/            # LaTeX template system
│   └── ...
└── scripts/              # Database and deployment scripts
```

## 🔧 Development Commands

### Development

```bash
npm run dev          # Start development server with Turbopack
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
```

### Database Operations

```bash
npm run db:generate  # Generate Drizzle migrations
npm run db:push      # Push schema changes to database
npm run db:migrate   # Run database migrations
npm run db:indexes   # Apply performance indexes
npm run db:monitor   # Monitor database performance
```

### Production & Monitoring

```bash
npm run monitor:production    # Monitor production metrics
npm run rollback:emergency   # Emergency rollback script
npm run health:check         # Health check endpoint test
```

## 🏗️ Architecture

### Credit-Based Billing System

The application features a streamlined credit-based billing system that:

- **Credit management** with automatic reset cycles
- **Real-time usage tracking** via UsageIndicator component
- **Webhook integration** for subscription updates
- **Rate limiting** to prevent excessive API usage
- **Graceful fallbacks** when external services fail
- **Optimized API calls** with smart caching and session-based sync

### Database Performance

- **Optimized queries** with proper indexing
- **Connection pooling** for better performance
- **Performance monitoring** and query optimization
- **Automated maintenance** scripts

### AI Integration

- **Streaming responses** for better user experience
- **Fallback content** when AI services are unavailable
- **Rate limiting** to manage API costs
- **Context-aware generation** based on user profiles

## 🚀 Deployment

### Vercel (Recommended)

```bash
# Deploy to Vercel
vercel --prod
```

### Docker

```bash
# Build and run with Docker
docker-compose up --build
```

### Environment Setup

Ensure all environment variables are configured:

- Database connection
- Authentication keys
- AI service keys
- Webhook secrets

## 📊 Monitoring & Analytics

The application includes comprehensive monitoring:

- **Performance metrics** for database and API calls
- **Credit usage analytics** for billing and feature adoption
- **Error tracking** and logging with BillingErrorHandler
- **Health checks** for all critical services
- **Database performance monitoring** with automated optimization
- **Real-time usage indicators** for user feedback

## 🔒 Security

- **Authentication** via Clerk with middleware protection
- **Rate limiting** on all API endpoints
- **Input validation** with Zod schemas
- **SQL injection protection** via Drizzle ORM
- **Environment variable validation**

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:

- Check the documentation in `/docs`
- Review the troubleshooting guides
- Open an issue on GitHub

---

Built with ❤️ using Next.js, TypeScript, and modern web technologies.
