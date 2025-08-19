import {
  AutoApplyIcon,
  ColdEmailIcon,
  CompanyIntelIcon,
  CoverLetterIcon,
  LaTeXIcon,
  SocialOutreachIcon,
} from "@/components/FeatureIcons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { VideoPopup } from "@/components/VideoPopup";
import {
  ArrowRight,
  CheckCircle,
  Github,
  Linkedin,
  Sparkles,
  Star,
  Twitter,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Hero Section */}
      <section className="pt-32 pb-24 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center space-y-12">
            <div className="space-y-8">
              <Badge
                variant="outline"
                className="border-primary/20 text-primary bg-primary/5 font-medium px-4 py-2"
              >
                <Sparkles className="w-4 h-4 mr-2" />
                AI-Powered LaTeX Resume Optimization
              </Badge>
              <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl xl:text-8xl font-bold text-foreground leading-tight tracking-tight">
                Hunt your dream job with{" "}
                <span className="font-black text-primary">AI-tailored</span>{" "}
                LaTeX resumes
              </h1>
              <p className="text-lg sm:text-xl md:text-2xl text-muted-foreground max-w-3xl mx-auto leading-relaxed font-medium">
                Upload your LaTeX resume and let AI tailor it for each job.
                Generate optimized cover letters, cold emails and social media
                outreach while analyzing company insights and recruiter
                profiles.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-6 justify-center">
              <Button
                size="lg"
                className="bg-primary hover:bg-primary/90 text-primary-foreground px-10 py-6 text-lg font-semibold shadow-tweakcn-lg hover:shadow-tweakcn-xl transition-all duration-300"
                asChild
              >
                <Link href="/plans">
                  Start for Free Today
                  <ArrowRight className="ml-3 h-5 w-5" />
                </Link>
              </Button>
              <VideoPopup>
                <Button
                  size="lg"
                  variant="outline"
                  className="px-10 py-6 text-lg font-semibold border-border bg-card hover:bg-accent shadow-tweakcn hover:border-primary/30 transition-all duration-300"
                >
                  View Demo
                </Button>
              </VideoPopup>
            </div>

            <div className="flex items-center justify-center space-x-12 pt-8">
              <div className="flex flex-col items-center gap-2 sm:flex-row sm:items-center sm:gap-3">
                <div className="flex flex-row sm:-space-x-3 gap-[-1px] sm:gap-0">
                  <Image
                    src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=40&h=40&fit=crop&crop=face&auto=format"
                    alt="User 1"
                    className="w-10 h-10 rounded-full border-2 border-background object-cover shadow-tweakcn-sm"
                    width={40}
                    height={40}
                  />
                  <Image
                    src="https://images.unsplash.com/photo-1610276198568-eb6d0ff53e48?w=40&h=40&fit=crop&crop=face&auto=format"
                    alt="User 2"
                    className="w-10 h-10 rounded-full border-2 border-background object-cover shadow-tweakcn-sm"
                    width={40}
                    height={40}
                  />
                  <Image
                    src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=40&h=40&fit=crop&crop=face&auto=format"
                    alt="User 3"
                    className="w-10 h-10 rounded-full border-2 border-background object-cover shadow-tweakcn-sm"
                    width={40}
                    height={40}
                  />
                  <Image
                    src="https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=40&h=40&fit=crop&crop=face&auto=format"
                    alt="User 4"
                    className="w-10 h-10 rounded-full border-2 border-background object-cover shadow-tweakcn-sm"
                    width={40}
                    height={40}
                  />
                </div>
                <span className="text-muted-foreground font-semibold">
                  10,000+ users
                </span>
              </div>
              <div className="flex items-center space-x-2">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star key={i} className="w-5 h-5 fill-primary text-primary" />
                ))}
                <span className="text-muted-foreground ml-3 font-semibold">
                  4.9/5
                </span>
              </div>
            </div>
          </div>

          {/* Hero Visual Element */}
          <div className="mt-24">
            <div className="relative max-w-4xl mx-auto">
              <div className="bg-gradient-to-br from-card to-accent/20 rounded-3xl p-12 border border-border shadow-tweakcn">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  <div className="space-y-4">
                    <div className="w-16 h-16 rounded-2xl flex items-center justify-center">
                      <LaTeXIcon />
                    </div>
                    <h3 className="text-xl font-bold">LaTeX Optimization</h3>
                    <p className="text-muted-foreground">
                      AI analyzes and tailors your LaTeX resume for each job
                      application.
                    </p>
                  </div>
                  <div className="space-y-4">
                    <div className="w-16 h-16 rounded-2xl flex items-center justify-center">
                      <CompanyIntelIcon />
                    </div>
                    <h3 className="text-xl font-bold">Company Intelligence</h3>
                    <p className="text-muted-foreground">
                      Deep insights into company culture, funding and hiring
                      patterns.
                    </p>
                  </div>
                  <div className="space-y-4">
                    <div className="w-16 h-16 rounded-2xl flex items-center justify-center">
                      <SocialOutreachIcon />
                    </div>
                    <h3 className="text-xl font-bold">
                      Multi-Platform Outreach
                    </h3>
                    <p className="text-muted-foreground">
                      Generate messages for LinkedIn, Twitter and YC Work at
                      Startups.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 px-4 bg-muted/30">
        <div className="max-w-6xl mx-auto">
          <div className="text-center space-y-6 mb-20">
            <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-foreground">
              Everything you need to land your next role
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto font-medium leading-relaxed">
              From LaTeX resume optimization to company intelligence, Huntify
              handles every aspect of your job search with precision and
              sophistication.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            <Card className="border-border hover:border-primary/30 transition-all duration-300 shadow-tweakcn-sm hover:shadow-tweakcn bg-card group">
              <CardHeader className="pb-6">
                <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110">
                  <LaTeXIcon />
                </div>
                <CardTitle className="text-2xl font-bold">
                  LaTeX Resume Tailoring
                </CardTitle>
                <CardDescription className="text-muted-foreground leading-relaxed font-medium text-base">
                  Upload your LaTeX resume and let AI automatically tailor it to
                  match job descriptions and company requirements with
                  precision.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-border hover:border-primary/30 transition-all duration-300 shadow-tweakcn-sm hover:shadow-tweakcn bg-card group">
              <CardHeader className="pb-6">
                <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110">
                  <ColdEmailIcon />
                </div>
                <CardTitle className="text-2xl font-bold">
                  Custom Cold Emails
                </CardTitle>
                <CardDescription className="text-muted-foreground leading-relaxed font-medium text-base">
                  Generate personalized cold emails that get responses from
                  hiring managers and decision makers at your target companies.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-border hover:border-green-500/50 transition-all duration-300 shadow-tweakcn-sm hover:shadow-tweakcn bg-card group">
              <CardHeader className="pb-6">
                <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110">
                  <CoverLetterIcon />
                </div>
                <CardTitle className="text-2xl font-bold">
                  Cover Letter Generation
                </CardTitle>
                <CardDescription className="text-muted-foreground leading-relaxed font-medium text-base">
                  Create compelling cover letters that align perfectly with your
                  tailored resume and target role requirements.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-border hover:border-blue-500/50 transition-all duration-300 shadow-tweakcn-sm hover:shadow-tweakcn bg-card group">
              <CardHeader className="pb-6">
                <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110">
                  <SocialOutreachIcon />
                </div>
                <CardTitle className="text-2xl font-bold">
                  Social Media Outreach
                </CardTitle>
                <CardDescription className="text-muted-foreground leading-relaxed font-medium text-base">
                  Generate engaging messages for YC Work at Startups, LinkedIn,
                  and Twitter/X to expand your professional network effectively.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-border hover:border-purple-500/50 transition-all duration-300 shadow-tweakcn-sm hover:shadow-tweakcn bg-card group">
              <CardHeader className="pb-6">
                <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110">
                  <CompanyIntelIcon />
                </div>
                <CardTitle className="text-2xl font-bold">
                  Company Intelligence
                </CardTitle>
                <CardDescription className="text-muted-foreground leading-relaxed font-medium text-base">
                  Analyze company websites, funding history and recruiter
                  profiles to craft highly targeted applications.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-border hover:border-primary/30 transition-all duration-300 shadow-tweakcn-sm hover:shadow-tweakcn bg-card relative group">
              <CardHeader className="pb-6">
                <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110">
                  <AutoApplyIcon />
                </div>
                <CardTitle className="text-2xl font-bold">
                  Auto-Apply & MCP Integration
                </CardTitle>
                <CardDescription className="text-muted-foreground leading-relaxed font-medium text-base">
                  Automated job applications with MCP integration for seamless
                  workflow automation and enhanced productivity.
                </CardDescription>
                <Badge
                  variant="outline"
                  className="absolute top-6 right-6 border-primary/20 text-primary font-semibold"
                >
                  Coming Soon
                </Badge>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12 text-center">
            <div className="space-y-4">
              <div className="text-5xl font-black text-foreground">10,000+</div>
              <div className="text-muted-foreground font-semibold text-lg">
                LaTeX resumes optimized
              </div>
            </div>
            <div className="space-y-4">
              <div className="text-5xl font-black text-primary">85%</div>
              <div className="text-muted-foreground font-semibold text-lg">
                Interview rate increase
              </div>
            </div>
            <div className="space-y-4">
              <div className="text-5xl font-black text-foreground">50,000+</div>
              <div className="text-muted-foreground font-semibold text-lg">
                Cold emails generated
              </div>
            </div>
            <div className="space-y-4">
              <div className="text-5xl font-black text-primary">72%</div>
              <div className="text-muted-foreground font-semibold text-lg">
                Faster job placement
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section id="testimonials" className="py-24 px-4 bg-muted/30">
        <div className="max-w-6xl mx-auto">
          <div className="text-center space-y-6 mb-20">
            <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-foreground">
              Trusted by job seekers worldwide
            </h2>
            <p className="text-xl text-muted-foreground font-medium">
              See how Huntify has transformed careers across industries and
              skill levels.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            <Card className="border-border shadow-tweakcn hover:shadow-tweakcn transition-shadow duration-300 bg-card">
              <CardContent className="p-8">
                <div className="flex items-center space-x-1 mb-8">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Star
                      key={i}
                      className="w-6 h-6 fill-primary text-primary"
                    />
                  ))}
                </div>
                <p className="text-foreground mb-8 leading-relaxed font-medium text-lg">
                  "Huntify's LaTeX optimization helped me land my dream job at a
                  Fortune 500 company. The tailored resume got me 3x more
                  interviews than my generic version."
                </p>
                <div className="flex items-center space-x-4">
                  <Image
                    src="https://images.unsplash.com/photo-1632765854612-9b02b6ec2b15??w=60&h=60&fit=crop&crop=face&auto=format"
                    alt="Sarah Chen"
                    className="w-14 h-14 rounded-full object-cover shadow-tweakcn-sm"
                    width={56}
                    height={56}
                  />
                  <div>
                    <div className="font-bold text-foreground text-lg">
                      Sarah Chen
                    </div>
                    <div className="text-muted-foreground font-medium">
                      Software Engineer at Google
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border shadow-tweakcn hover:shadow-tweakcn transition-shadow duration-300 bg-card">
              <CardContent className="p-8">
                <div className="flex items-center space-x-1 mb-8">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Star
                      key={i}
                      className="w-6 h-6 fill-primary text-primary"
                    />
                  ))}
                </div>
                <p className="text-foreground mb-8 leading-relaxed font-medium text-lg">
                  "The company intelligence feature is incredible. I got
                  insights into funding rounds and recruiter backgrounds that
                  helped me craft perfect outreach messages."
                </p>
                <div className="flex items-center space-x-4">
                  <Image
                    src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=60&h=60&fit=crop&crop=face&auto=format"
                    alt="Michael Rodriguez"
                    className="w-14 h-14 rounded-full object-cover shadow-tweakcn-sm"
                    width={56}
                    height={56}
                  />
                  <div>
                    <div className="font-bold text-foreground text-lg">
                      Michael Rodriguez
                    </div>
                    <div className="text-muted-foreground font-medium">
                      Marketing Manager at Spotify
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border shadow-tweakcn hover:shadow-tweakcn transition-shadow duration-300 bg-card">
              <CardContent className="p-8">
                <div className="flex items-center space-x-1 mb-8">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Star
                      key={i}
                      className="w-6 h-6 fill-primary text-primary"
                    />
                  ))}
                </div>
                <p className="text-foreground mb-8 leading-relaxed font-medium text-lg">
                  "As a career changer, Huntify's social media message
                  generation helped me connect with the right people on LinkedIn
                  and Twitter. Absolute game changer!"
                </p>
                <div className="flex items-center space-x-4">
                  <Image
                    src="https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=60&h=60&fit=crop&crop=face&auto=format"
                    alt="Emily Johnson"
                    className="w-14 h-14 rounded-full object-cover shadow-tweakcn-sm"
                    width={56}
                    height={56}
                  />
                  <div>
                    <div className="font-bold text-foreground text-lg">
                      Emily Johnson
                    </div>
                    <div className="text-muted-foreground font-medium">
                      UX Designer at Airbnb
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-24 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center space-y-6 mb-20">
            <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-foreground">
              Simple, transparent pricing
            </h2>
            <p className="text-xl text-muted-foreground font-medium">
              Choose the plan that fits your job search needs. No hidden fees,
              cancel anytime.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto">
            {/* Free Plan */}
            <Card className="border-border shadow-tweakcn hover:shadow-tweakcn transition-shadow duration-300 bg-card">
              <CardHeader className="text-center pb-6">
                <CardTitle className="text-2xl font-bold">Free</CardTitle>
                <div className="text-5xl font-black text-foreground mt-4">
                  $0
                  <span className="text-lg font-semibold text-muted-foreground">
                    /month
                  </span>
                </div>
                <CardDescription className="font-bold">
                  Always Free
                </CardDescription>
                <CardDescription className="font-medium">
                  Up to 5 generations per month
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <ul className="space-y-3">
                  <li className="flex items-center space-x-3">
                    <CheckCircle className="w-5 h-5 text-primary" />
                    <span className="font-medium">Resume Tailoring</span>
                  </li>
                  <li className="flex items-center space-x-3">
                    <CheckCircle className="w-5 h-5 text-primary" />
                    <span className="font-medium">LaTeX Resume</span>
                  </li>
                  <li className="flex items-center space-x-3">
                    <CheckCircle className="w-5 h-5 text-primary" />
                    <span className="font-medium">Cold Email</span>
                  </li>
                  <li className="flex items-center space-x-3">
                    <CheckCircle className="w-5 h-5 text-primary" />
                    <span className="font-medium">Cover Letter</span>
                  </li>
                  <li className="flex items-center space-x-3">
                    <CheckCircle className="w-5 h-5 text-primary" />
                    <span className="font-medium">Resume Optimization</span>
                  </li>
                </ul>
                <Button
                  className="w-full bg-card border-border hover:bg-accent shadow-tweakcn-sm font-semibold py-4 hover:border-primary/30 transition-all duration-300"
                  variant="outline"
                  asChild
                >
                  <Link href="/new">Get Started</Link>
                </Button>
              </CardContent>
            </Card>

            {/* Basic Plan */}
            <Card className="border-border shadow-tweakcn hover:shadow-tweakcn transition-shadow duration-300 bg-card">
              <CardHeader className="text-center pb-6">
                <CardTitle className="text-2xl font-bold">Basic</CardTitle>
                <div className="text-5xl font-black text-foreground mt-4">
                  $5
                  <span className="text-lg font-semibold text-muted-foreground">
                    /month
                  </span>
                </div>
                <div className="text-sm text-muted-foreground font-bold">
                  $4.50/month when billed annually
                </div>
                <CardDescription className="font-medium">
                  Up to 300 generations per month
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <ul className="space-y-3">
                  <li className="flex items-center space-x-3">
                    <CheckCircle className="w-5 h-5 text-primary" />
                    <span className="font-medium">Resume Tailoring</span>
                  </li>
                  <li className="flex items-center space-x-3">
                    <CheckCircle className="w-5 h-5 text-primary" />
                    <span className="font-medium">LaTeX Resume</span>
                  </li>
                  <li className="flex items-center space-x-3">
                    <CheckCircle className="w-5 h-5 text-primary" />
                    <span className="font-medium">Cold Email</span>
                  </li>
                  <li className="flex items-center space-x-3">
                    <CheckCircle className="w-5 h-5 text-primary" />
                    <span className="font-medium">Cover Letter</span>
                  </li>
                  <li className="flex items-center space-x-3">
                    <CheckCircle className="w-5 h-5 text-primary" />
                    <span className="font-medium">Resume Optimization</span>
                  </li>
                </ul>
                <Button
                  className="w-full bg-card border-border hover:bg-accent shadow-tweakcn-sm font-semibold py-4 hover:border-primary/30 transition-all duration-300"
                  variant="outline"
                >
                  Choose this Plan
                </Button>
              </CardContent>
            </Card>

            {/* Premium Plan - Most Popular */}
            <Card className="border-2 border-primary shadow-tweakcn hover:shadow-tweakcn transition-shadow duration-300 bg-card relative scale-105">
              <Badge className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-primary text-primary-foreground font-bold px-4 py-1 text-xs">
                Most Popular
              </Badge>
              <CardHeader className="text-center pb-6">
                <CardTitle className="text-2xl font-bold">Premium</CardTitle>
                <div className="text-5xl font-black text-foreground mt-4">
                  $10
                  <span className="text-lg font-semibold text-muted-foreground">
                    /month
                  </span>
                </div>
                <div className="text-sm text-muted-foreground font-bold">
                  $9/month when billed annually
                </div>
                <CardDescription className="font-medium">
                  Up to 700 generations per month
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <ul className="space-y-3">
                  <li className="flex items-center space-x-3">
                    <CheckCircle className="w-5 h-5 text-primary" />
                    <span className="font-medium">Resume Tailoring</span>
                  </li>
                  <li className="flex items-center space-x-3">
                    <CheckCircle className="w-5 h-5 text-primary" />
                    <span className="font-medium">LaTeX Resume</span>
                  </li>
                  <li className="flex items-center space-x-3">
                    <CheckCircle className="w-5 h-5 text-primary" />
                    <span className="font-medium">Cold Email</span>
                  </li>
                  <li className="flex items-center space-x-3">
                    <CheckCircle className="w-5 h-5 text-primary" />
                    <span className="font-medium">Cover Letter</span>
                  </li>
                  <li className="flex items-center space-x-3">
                    <CheckCircle className="w-5 h-5 text-primary" />
                    <span className="font-medium">Resume Optimization</span>
                  </li>
                </ul>
                <Button
                  className="w-full bg-primary hover:bg-primary/90 text-primary-foreground shadow-tweakcn font-semibold py-4 hover:shadow-tweakcn transition-all duration-300"
                  asChild
                >
                  <Link href="/plans">Choose this Plan</Link>
                </Button>
              </CardContent>
            </Card>

            {/* Professional Plan */}
            <Card className="border-border shadow-tweakcn hover:shadow-tweakcn transition-shadow duration-300 bg-card">
              <CardHeader className="text-center pb-6">
                <CardTitle className="text-2xl font-bold">
                  Professional
                </CardTitle>
                <div className="text-5xl font-black text-foreground mt-4">
                  $30
                  <span className="text-lg font-semibold text-muted-foreground">
                    /month
                  </span>
                </div>
                <div className="text-sm text-muted-foreground font-bold">
                  $27/month when billed annually
                </div>
                <CardDescription className="font-medium">
                  Up to 2500 generations per month
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <ul className="space-y-3">
                  <li className="flex items-center space-x-3">
                    <CheckCircle className="w-5 h-5 text-primary" />
                    <span className="font-medium">Resume Tailoring</span>
                  </li>
                  <li className="flex items-center space-x-3">
                    <CheckCircle className="w-5 h-5 text-primary" />
                    <span className="font-medium">LaTeX Resume</span>
                  </li>
                  <li className="flex items-center space-x-3">
                    <CheckCircle className="w-5 h-5 text-primary" />
                    <span className="font-medium">Cold Email</span>
                  </li>
                  <li className="flex items-center space-x-3">
                    <CheckCircle className="w-5 h-5 text-primary" />
                    <span className="font-medium">Cover Letter</span>
                  </li>
                  <li className="flex items-center space-x-3">
                    <CheckCircle className="w-5 h-5 text-primary" />
                    <span className="font-medium">Resume Optimization</span>
                  </li>
                </ul>
                <Button
                  className="w-full bg-card border-border hover:bg-accent shadow-tweakcn-sm font-semibold py-4 hover:border-primary/30 transition-all duration-300"
                  variant="outline"
                >
                  Choose this Plan
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-4 bg-muted/30">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-8">
            Ready to hunt your next opportunity?
          </h2>
          <p className="text-xl text-muted-foreground mb-12 font-medium leading-relaxed">
            Join thousands of professionals who've transformed their job search
            with AI-powered LaTeX optimization and company intelligence.
          </p>
          <div className="flex flex-col sm:flex-row gap-6 justify-center">
            <Button
              size="lg"
              className="bg-primary hover:bg-primary/90 text-primary-foreground px-12 py-6 text-xl font-bold shadow-tweakcn hover:shadow-tweakcn transition-all duration-300"
              asChild
            >
              <Link href="/plans">
                Start for Free Today
                <ArrowRight className="ml-3 h-6 w-6" />
              </Link>
            </Button>
            <VideoPopup>
              <Button
                size="lg"
                variant="outline"
                className="px-12 py-6 text-xl font-bold border-border bg-card hover:bg-accent shadow-tweakcn-sm hover:border-primary/30 transition-all duration-300"
              >
                View Demo
              </Button>
            </VideoPopup>
          </div>
          <p className="text-muted-foreground text-lg mt-8 font-medium">
            <Link
              href="/plans"
              className="hover:text-primary transition-colors"
            >
              View detailed pricing and features →
            </Link>
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-20 px-4 bg-card">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12">
            <div className="space-y-6">
              <h3 className="text-2xl font-bold text-foreground">Huntify</h3>
              <p className="text-muted-foreground leading-relaxed font-medium text-lg">
                AI-powered LaTeX resume optimization and job search intelligence
                platform.
              </p>
            </div>
            <div>
              <h4 className="font-bold text-foreground mb-6 text-lg">
                Product
              </h4>
              <ul className="space-y-4 text-muted-foreground font-medium">
                <li>
                  <Link
                    href="#features"
                    className="hover:text-primary transition-colors"
                  >
                    Features
                  </Link>
                </li>
                <li>
                  <Link
                    href="#pricing"
                    className="hover:text-primary transition-colors"
                  >
                    Pricing
                  </Link>
                </li>
                <li>
                  <Link
                    href="#"
                    className="hover:text-primary transition-colors"
                  >
                    API
                  </Link>
                </li>
                <li>
                  <Link
                    href="#"
                    className="hover:text-primary transition-colors"
                  >
                    LaTeX Templates
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-foreground mb-6 text-lg">
                Connect
              </h4>
              <ul className="space-y-4 text-muted-foreground font-medium">
                <li>
                  <a
                    href="https://linkedin.com/in/soham-gupta-in"
                    className="hover:text-primary transition-colors flex items-center gap-2"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Linkedin className="w-4 h-4" />
                    LinkedIn
                  </a>
                </li>
                <li>
                  <a
                    href="https://twitter.com/sohamgpt"
                    className="hover:text-primary transition-colors flex items-center gap-2"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Twitter className="w-4 h-4" />
                    Twitter
                  </a>
                </li>
                <li>
                  <a
                    href="https://github.com/gupta-soham"
                    className="hover:text-primary transition-colors flex items-center gap-2"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Github className="w-4 h-4" />
                    GitHub
                  </a>
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t border-border mt-16 pt-8 text-center">
            <p className="text-muted-foreground font-medium text-lg">
              &copy; 2025 Huntify. All rights reserved.
            </p>
            <p className="text-neutral-400 text-xs font-light">
              Made with ♥ for developers everywhere by{" "}
              <Link
                className="italic text-neutral-600 hover:underline"
                href="https://sohamgupta.vercel.app"
              >
                Soham Gupta
              </Link>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
