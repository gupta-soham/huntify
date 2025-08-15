"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function ThemeShowcase() {
  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-6xl mx-auto space-y-12">
        {/* Header */}
        <div className="text-center space-y-4">
          <h1 className="text-5xl font-bold text-foreground">
            TweakCN Theme Showcase
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Experience the beautiful new design with Outfit, Lora, and Roboto
            Mono fonts
          </p>
        </div>

        {/* Typography Section */}
        <Card className="shadow-tweakcn-lg">
          <CardHeader>
            <CardTitle className="text-2xl">Typography</CardTitle>
            <CardDescription>
              Showcasing the new font stack with Outfit, Lora, and Roboto Mono
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <h2 className="text-3xl font-bold mb-2">
                Outfit Sans-Serif (Headings)
              </h2>
              <p className="text-lg text-muted-foreground">
                This is the primary font for headings and UI elements
              </p>
            </div>
            <div>
              <h3 className="text-xl font-serif font-bold mb-2">
                Lora Serif (Accent)
              </h3>
              <p className="font-serif text-muted-foreground">
                This elegant serif font adds sophistication to special content
              </p>
            </div>
            <div>
              <h4 className="text-lg font-mono font-bold mb-2">
                Roboto Mono (Code)
              </h4>
              <code className="font-mono bg-muted px-2 py-1 rounded text-sm">
                const theme = "tweakcn-beautiful";
              </code>
            </div>
          </CardContent>
        </Card>

        {/* Color Palette */}
        <Card className="shadow-tweakcn-lg">
          <CardHeader>
            <CardTitle className="text-2xl">Color Palette</CardTitle>
            <CardDescription>
              Modern OKLCH color space with purple/violet accents
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="space-y-2">
                <div className="h-16 bg-primary rounded-lg shadow-tweakcn"></div>
                <p className="text-sm font-medium">Primary</p>
              </div>
              <div className="space-y-2">
                <div className="h-16 bg-secondary rounded-lg shadow-tweakcn"></div>
                <p className="text-sm font-medium">Secondary</p>
              </div>
              <div className="space-y-2">
                <div className="h-16 bg-accent rounded-lg shadow-tweakcn"></div>
                <p className="text-sm font-medium">Accent</p>
              </div>
              <div className="space-y-2">
                <div className="h-16 bg-muted rounded-lg shadow-tweakcn"></div>
                <p className="text-sm font-medium">Muted</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Orange Gradient Utilities */}
        <Card className="shadow-tweakcn-lg">
          <CardHeader>
            <CardTitle className="text-2xl">
              Orange Gradient Utilities
            </CardTitle>
            <CardDescription>
              Custom orange gradient utilities for consistent branding
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-8">
            {/* Gradient Backgrounds */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Background Gradients</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-gradient-orange text-white p-6 rounded-lg shadow-tweakcn">
                  <h4 className="font-semibold mb-2">bg-gradient-orange</h4>
                  <p className="text-sm opacity-90">
                    Primary orange gradient background
                  </p>
                </div>
                <div className="bg-gradient-orange hover-gradient-orange text-white p-6 rounded-lg shadow-tweakcn transition-all duration-300 cursor-pointer">
                  <h4 className="font-semibold mb-2">With Hover Effect</h4>
                  <p className="text-sm opacity-90">
                    hover-gradient-orange (hover me!)
                  </p>
                </div>
              </div>
            </div>

            {/* Text Gradients */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Text Gradients</h3>
              <div className="space-y-3">
                <h2 className="text-3xl font-bold text-gradient-orange">
                  Large Heading with Orange Gradient
                </h2>
                <p className="text-xl text-gradient-orange">
                  Medium text with text-gradient-orange utility
                </p>
                <span className="text-sm font-medium text-gradient-orange">
                  Small text with gradient effect
                </span>
              </div>
            </div>

            {/* Buttons with Orange Gradients */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Orange Gradient Buttons</h3>
              <div className="flex flex-wrap gap-4">
                <Button className="bg-gradient-orange hover-gradient-orange shadow-orange text-white">
                  Primary CTA Button
                </Button>
                <Button className="bg-gradient-orange hover-gradient-orange text-white px-6 py-3 text-lg">
                  Large Button
                </Button>
                <Button
                  variant="outline"
                  className="border-orange-500 text-gradient-orange hover:bg-gradient-orange hover:text-white transition-all duration-300"
                >
                  Outline Orange
                </Button>
              </div>
            </div>

            {/* Badges with Orange Gradients */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Orange Gradient Badges</h3>
              <div className="flex flex-wrap gap-2">
                <Badge className="bg-gradient-orange hover-gradient-orange text-white shadow-tweakcn-sm">
                  Featured
                </Badge>
                <Badge className="bg-gradient-orange text-white shadow-tweakcn-sm">
                  Premium
                </Badge>
                <Badge
                  variant="outline"
                  className="border-orange-500 text-gradient-orange"
                >
                  Special Offer
                </Badge>
              </div>
            </div>

            {/* Shadow Orange Examples */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Orange Shadow Effects</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-gradient-orange shadow-orange text-white p-4 rounded-lg">
                  <h4 className="font-semibold mb-2">With Orange Shadow</h4>
                  <p className="text-sm opacity-90">shadow-orange utility</p>
                </div>
                <div className="bg-white border border-orange-200 p-4 rounded-lg shadow-lg shadow-orange-500/20 hover:shadow-xl hover:shadow-orange-500/30 transition-all duration-300 cursor-pointer">
                  <h4 className="font-semibold mb-2 text-gradient-orange">
                    Custom Orange Shadow
                  </h4>
                  <p className="text-sm text-muted-foreground">
                    Hover for enhanced effect
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Components */}
        <Card className="shadow-tweakcn-lg">
          <CardHeader>
            <CardTitle className="text-2xl">UI Components</CardTitle>
            <CardDescription>
              Styled with the new theme and enhanced shadows
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-8">
            {/* Buttons */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Buttons</h3>
              <div className="flex flex-wrap gap-4">
                <Button className="shadow-tweakcn">Primary Button</Button>
                <Button variant="secondary" className="shadow-tweakcn-sm">
                  Secondary
                </Button>
                <Button variant="outline" className="shadow-tweakcn-sm">
                  Outline
                </Button>
                <Button variant="ghost">Ghost</Button>
              </div>
            </div>

            {/* Form Elements */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Form Elements</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-md">
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="Enter your email"
                    className="shadow-tweakcn-sm"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="name">Name</Label>
                  <Input
                    id="name"
                    placeholder="Enter your name"
                    className="shadow-tweakcn-sm"
                  />
                </div>
              </div>
            </div>

            {/* Badges */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Badges</h3>
              <div className="flex flex-wrap gap-2">
                <Badge className="shadow-tweakcn-sm">Default</Badge>
                <Badge variant="secondary" className="shadow-tweakcn-sm">
                  Secondary
                </Badge>
                <Badge variant="outline" className="shadow-tweakcn-sm">
                  Outline
                </Badge>
                <Badge variant="destructive" className="shadow-tweakcn-sm">
                  Destructive
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Shadow Variations */}
        <Card className="shadow-tweakcn-lg">
          <CardHeader>
            <CardTitle className="text-2xl">Shadow System</CardTitle>
            <CardDescription>
              Custom shadow utilities with the TweakCN theme
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-6 bg-card rounded-lg shadow-tweakcn-sm">
                <h4 className="font-semibold mb-2">Small Shadow</h4>
                <p className="text-sm text-muted-foreground">
                  shadow-tweakcn-sm
                </p>
              </div>
              <div className="p-6 bg-card rounded-lg shadow-tweakcn">
                <h4 className="font-semibold mb-2">Default Shadow</h4>
                <p className="text-sm text-muted-foreground">shadow-tweakcn</p>
              </div>
              <div className="p-6 bg-card rounded-lg shadow-tweakcn-lg">
                <h4 className="font-semibold mb-2">Large Shadow</h4>
                <p className="text-sm text-muted-foreground">
                  shadow-tweakcn-lg
                </p>
              </div>
              <div className="p-6 bg-card rounded-lg shadow-tweakcn-xl">
                <h4 className="font-semibold mb-2">Extra Large</h4>
                <p className="text-sm text-muted-foreground">
                  shadow-tweakcn-xl
                </p>
              </div>
              <div className="p-6 bg-card rounded-lg shadow-tweakcn-2xl">
                <h4 className="font-semibold mb-2">2X Large</h4>
                <p className="text-sm text-muted-foreground">
                  shadow-tweakcn-2xl
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Feature Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="shadow-tweakcn-lg hover:shadow-tweakcn-xl transition-shadow duration-300">
            <CardHeader>
              <CardTitle className="text-xl">Beautiful Design</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Modern OKLCH colors with sophisticated purple accents
              </p>
            </CardContent>
          </Card>

          <Card className="shadow-tweakcn-lg hover:shadow-tweakcn-xl transition-shadow duration-300">
            <CardHeader>
              <CardTitle className="text-xl">Premium Typography</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Outfit, Lora, and Roboto Mono for perfect readability
              </p>
            </CardContent>
          </Card>

          <Card className="shadow-tweakcn-lg hover:shadow-tweakcn-xl transition-shadow duration-300">
            <CardHeader>
              <CardTitle className="text-xl">Enhanced Shadows</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Custom shadow system for depth and visual hierarchy
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Footer */}
        <div className="text-center py-8">
          <p className="text-muted-foreground">
            Theme applied successfully! Visit{" "}
            <a href="/" className="text-primary hover:underline font-medium">
              the main application
            </a>{" "}
            to see it in action.
          </p>
        </div>
      </div>
    </div>
  );
}
