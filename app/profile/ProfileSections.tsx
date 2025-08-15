import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  User as UserIcon,
  Code,
  Briefcase,
  GraduationCap,
  FileText,
  Edit,
} from "lucide-react";
import Link from "next/link";
import React from "react";

export default function ProfileSections({
  fullProfile,
  handleEditSection,
}: {
  fullProfile: any;
  handleEditSection: (section: string, data: any) => void;
}) {
  // Personal Info
  const PersonalInfo = () => (
    <Card className="border-0 shadow-sm bg-white/50 dark:bg-gray-800/50">
      <CardHeader className="pb-4">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-blue-50 dark:bg-blue-900/20">
              <UserIcon
                size={18}
                className="text-blue-600 dark:text-blue-400"
              />
            </div>
            <CardTitle className="text-lg font-medium">
              Personal Information
            </CardTitle>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() =>
              handleEditSection("personalInfo", {
                phone: fullProfile?.phone || "",
                location: fullProfile?.location || "",
              })
            }
            className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
          >
            <Edit size={16} />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-1">
            <Label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">
              Name
            </Label>
            <p className="text-gray-900 dark:text-white font-medium">
              {fullProfile?.name || "Not specified"}
            </p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">
              Email
            </Label>
            <p className="text-gray-900 dark:text-white font-medium">
              {fullProfile?.email || "Not specified"}
            </p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">
              Phone
            </Label>
            <p className="text-gray-900 dark:text-white font-medium">
              {fullProfile?.phone || "Not specified"}
            </p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">
              Location
            </Label>
            <p className="text-gray-900 dark:text-white font-medium">
              {fullProfile?.location || "Not specified"}
            </p>
          </div>
        </div>
        {fullProfile?.professionalSummary && (
          <div className="mt-6 pt-6 border-t border-gray-100 dark:border-gray-700">
            <Label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2 block">
              Professional Summary
            </Label>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
              {fullProfile.professionalSummary}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );

  // Skills
  const Skills = () => (
    <Card className="border-0 shadow-sm bg-white/50 dark:bg-gray-800/50">
      <CardHeader className="pb-4">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-green-50 dark:bg-green-900/20">
              <Code size={18} className="text-green-600 dark:text-green-400" />
            </div>
            <CardTitle className="text-lg font-medium">Skills</CardTitle>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() =>
              handleEditSection("skills", fullProfile?.skills || [])
            }
            className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
          >
            <Edit size={16} />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        {fullProfile?.skills && fullProfile.skills.length > 0 ? (
          <div className="space-y-5">
            {["Technical", "Framework", "Tool", "Language", "Soft"].map(
              (category) => {
                const categorySkills = fullProfile.skills.filter(
                  (skill: any) => skill.category === category
                );
                if (categorySkills.length === 0) return null;
                return (
                  <div key={category}>
                    <Label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-3 block">
                      {category}
                    </Label>
                    <div className="flex flex-wrap gap-2">
                      {categorySkills.map((skill: any, index: number) => (
                        <Badge
                          key={index}
                          variant="secondary"
                          className="text-sm px-3 py-1.5 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 border-0 font-medium"
                        >
                          {skill.name}
                        </Badge>
                      ))}
                    </div>
                  </div>
                );
              }
            )}
          </div>
        ) : (
          <p className="text-gray-500 dark:text-gray-400 text-center py-8">
            No skills added yet
          </p>
        )}
      </CardContent>
    </Card>
  );

  // Experience
  const Experience = () => (
    <Card className="border-0 shadow-sm bg-white/50 dark:bg-gray-800/50">
      <CardHeader className="pb-4">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-purple-50 dark:bg-purple-900/20">
              <Briefcase
                size={18}
                className="text-purple-600 dark:text-purple-400"
              />
            </div>
            <CardTitle className="text-lg font-medium">
              Work Experience
            </CardTitle>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() =>
              handleEditSection("experience", fullProfile?.experience || [])
            }
            className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
          >
            <Edit size={16} />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        {fullProfile?.experience && fullProfile.experience.length > 0 ? (
          <div className="space-y-8">
            {fullProfile.experience.map((exp: any, index: number) => (
              <div key={exp.id} className="relative pl-6">
                <div className="absolute left-0 top-2 w-2 h-2 bg-purple-400 rounded-full"></div>
                <div className="absolute left-1 top-4 w-0.5 h-full bg-gray-200 dark:bg-gray-700 -z-10"></div>
                <div className="flex justify-between items-start mb-3">
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900 dark:text-white text-lg">
                      {exp.position}
                    </h3>
                    <p className="text-purple-600 dark:text-purple-400 font-medium">
                      {exp.company}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                      {exp.location} • {exp.startDate} -{" "}
                      {exp.endDate ? exp.endDate : "Present"}
                    </p>
                  </div>
                  {exp.isCurrent && (
                    <Badge
                      variant="secondary"
                      className="bg-green-50 text-green-700 border-green-200 ml-4 flex-shrink-0"
                    >
                      Current
                    </Badge>
                  )}
                </div>
                {exp.description && (
                  <p className="text-gray-700 dark:text-gray-300 mb-4 leading-relaxed">
                    {exp.description}
                  </p>
                )}
                {exp.descriptions && exp.descriptions.length > 0 && (
                  <ul className="list-disc list-inside text-sm text-gray-600 dark:text-gray-400 space-y-1.5 mb-4 ml-2">
                    {exp.descriptions.map((description: string, i: number) => (
                      <li key={i} className="leading-relaxed">
                        {description}
                      </li>
                    ))}
                  </ul>
                )}
                {exp.technologies && exp.technologies.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {exp.technologies.map((tech: string, i: number) => (
                      <Badge
                        key={i}
                        variant="outline"
                        className="text-xs bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600"
                      >
                        {tech}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 dark:text-gray-400 text-center py-8">
            No work experience added yet
          </p>
        )}
      </CardContent>
    </Card>
  );

  // Education
  const Education = () => (
    <Card className="border-0 shadow-sm bg-white/50 dark:bg-gray-800/50">
      <CardHeader className="pb-4">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-orange-50 dark:bg-orange-900/20">
              <GraduationCap
                size={18}
                className="text-orange-600 dark:text-orange-400"
              />
            </div>
            <CardTitle className="text-lg font-medium">Education</CardTitle>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() =>
              handleEditSection("education", fullProfile?.education || [])
            }
            className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
          >
            <Edit size={16} />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        {fullProfile?.education && fullProfile.education.length > 0 ? (
          <div className="space-y-8">
            {fullProfile.education.map((edu: any, index: number) => (
              <div key={edu.id} className="relative pl-6">
                <div className="absolute left-0 top-2 w-2 h-2 bg-orange-400 rounded-full"></div>
                <div className="absolute left-1 top-4 w-0.5 h-full bg-gray-200 dark:bg-gray-700 -z-10"></div>
                <h3 className="font-semibold text-gray-900 dark:text-white text-lg">
                  {edu.degree}
                </h3>
                <p className="text-orange-600 dark:text-orange-400 font-medium">
                  {edu.institution}
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 mb-3">
                  {edu.field} • {edu.location} • {edu.startDate} -{" "}
                  {edu.endDate ? edu.endDate : "Present"}
                </p>
                {edu.gpa && (
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                    <span className="font-medium">GPA:</span> {edu.gpa}
                  </p>
                )}
                {edu.relevantCourses && edu.relevantCourses.length > 0 && (
                  <div>
                    <Label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2 block">
                      Relevant Courses
                    </Label>
                    <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                      {edu.relevantCourses.join(", ")}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 dark:text-gray-400 text-center py-8">
            No education added yet
          </p>
        )}
      </CardContent>
    </Card>
  );

  // Projects
  const Projects = () => (
    <Card className="border-0 shadow-sm bg-white/50 dark:bg-gray-800/50">
      <CardHeader className="pb-4">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-indigo-50 dark:bg-indigo-900/20">
              <FileText
                size={18}
                className="text-indigo-600 dark:text-indigo-400"
              />
            </div>
            <CardTitle className="text-lg font-medium">Projects</CardTitle>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() =>
              handleEditSection("projects", fullProfile?.projects || [])
            }
            className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
          >
            <Edit size={16} />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        {fullProfile?.projects && fullProfile.projects.length > 0 ? (
          <div className="space-y-8">
            {fullProfile.projects.map((project: any, index: number) => (
              <div key={project.id} className="relative pl-6">
                <div className="absolute left-0 top-2 w-2 h-2 bg-indigo-400 rounded-full"></div>
                <div className="absolute left-1 top-4 w-0.5 h-full bg-gray-200 dark:bg-gray-700 -z-10"></div>
                <div className="flex justify-between items-start mb-3">
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900 dark:text-white text-lg">
                      {project.name}
                    </h3>
                  </div>
                  {project.url && (
                    <Link
                      href={project.url}
                      target="_blank"
                      className="text-indigo-600 dark:text-indigo-400 hover:underline text-sm ml-4 flex-shrink-0 font-medium"
                    >
                      View Project →
                    </Link>
                  )}
                </div>
                {project.technologies && project.technologies.length > 0 && (
                  <div className="mb-4 flex flex-wrap gap-2">
                    {project.technologies.map((tech: string, i: number) => (
                      <Badge
                        key={i}
                        variant="outline"
                        className="text-xs bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600"
                      >
                        {tech}
                      </Badge>
                    ))}
                  </div>
                )}
                {project.descriptions && project.descriptions.length > 0 && (
                  <ul className="list-disc list-inside text-sm text-gray-600 dark:text-gray-400 space-y-1.5 ml-2 mb-3">
                    {project.descriptions.map((desc: string, i: number) => (
                      <li key={i} className="leading-relaxed">
                        {desc}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 dark:text-gray-400 text-center py-8">
            No projects added yet
          </p>
        )}
      </CardContent>
    </Card>
  );

  return (
    <>
      <PersonalInfo />
      <Skills />
      <Experience />
      <Education />
      <Projects />
    </>
  );
}
