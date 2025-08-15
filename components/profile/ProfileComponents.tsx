import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type {
  Education,
  Project,
  Skill,
  UserProfile,
  WorkExperience,
} from "@/lib/types/profile";
import { ExternalLink, Plus, Save, Trash2 } from "lucide-react";
import React, { useState } from "react";

// Personal Information Components
export function PersonalInfoDisplay({
  profile,
}: {
  profile: UserProfile | null;
}) {
  if (!profile) {
    return (
      <div className="text-center py-8 text-gray-500">
        <p>No personal information available.</p>
        <p className="text-sm mt-2">
          Add your LaTeX resume to automatically extract personal details.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div>
        <label className="text-sm font-medium text-gray-700">Name</label>
        <p className="mt-1">{profile.name || "Not provided"}</p>
      </div>
      <div>
        <label className="text-sm font-medium text-gray-700">Email</label>
        <p className="mt-1">{profile.email || "Not provided"}</p>
      </div>
      <div>
        <label className="text-sm font-medium text-gray-700">Phone</label>
        <p className="mt-1">{profile.phone || "Not provided"}</p>
      </div>
      <div>
        <label className="text-sm font-medium text-gray-700">Location</label>
        <p className="mt-1">{profile.location || "Not provided"}</p>
      </div>
      {profile.professionalSummary && (
        <div className="md:col-span-2">
          <label className="text-sm font-medium text-gray-700">
            Professional Summary
          </label>
          <p className="mt-1 text-gray-600">{profile.professionalSummary}</p>
        </div>
      )}
    </div>
  );
}

export function PersonalInfoEditor({
  profile,
  onSave,
  onCancel,
  isSaving,
}: {
  profile: UserProfile | null;
  onSave: (data: any) => void;
  onCancel: () => void;
  isSaving: boolean;
}) {
  const [formData, setFormData] = useState({
    name: profile?.name || "",
    email: profile?.email || "",
    phone: profile?.phone || "",
    location: profile?.location || "",
    professionalSummary: profile?.professionalSummary || "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-medium text-gray-700">Name</label>
          <Input
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="Your full name"
          />
        </div>
        <div>
          <label className="text-sm font-medium text-gray-700">Email</label>
          <Input
            type="email"
            value={formData.email}
            onChange={(e) =>
              setFormData({ ...formData, email: e.target.value })
            }
            placeholder="your.email@example.com"
          />
        </div>
        <div>
          <label className="text-sm font-medium text-gray-700">Phone</label>
          <Input
            value={formData.phone}
            onChange={(e) =>
              setFormData({ ...formData, phone: e.target.value })
            }
            placeholder="+1-234-567-8900"
          />
        </div>
        <div>
          <label className="text-sm font-medium text-gray-700">Location</label>
          <Input
            value={formData.location}
            onChange={(e) =>
              setFormData({ ...formData, location: e.target.value })
            }
            placeholder="City, State"
          />
        </div>
      </div>
      <div>
        <label className="text-sm font-medium text-gray-700">
          Professional Summary
        </label>
        <Textarea
          value={formData.professionalSummary}
          onChange={(e) =>
            setFormData({ ...formData, professionalSummary: e.target.value })
          }
          placeholder="Brief professional summary..."
          rows={3}
        />
      </div>
      <div className="flex justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={isSaving}
        >
          Cancel
        </Button>
        <Button type="submit" disabled={isSaving}>
          <Save size={16} />
          {isSaving ? "Saving..." : "Save"}
        </Button>
      </div>
    </form>
  );
}

// Skills Components
export function SkillsDisplay({ skills }: { skills: Skill[] }) {
  if (skills.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <p>No skills added yet.</p>
        <p className="text-sm mt-2">
          Add your LaTeX resume to automatically extract skills.
        </p>
      </div>
    );
  }

  const skillsByCategory = skills.reduce(
    (acc, skill) => {
      if (!acc[skill.category]) acc[skill.category] = [];
      acc[skill.category].push(skill);
      return acc;
    },
    {} as Record<string, Skill[]>
  );

  return (
    <div className="space-y-4">
      {Object.entries(skillsByCategory).map(([category, categorySkills]) => (
        <div key={category}>
          <h4 className="font-medium text-gray-900 mb-2">{category}</h4>
          <div className="flex flex-wrap gap-2">
            {categorySkills.map((skill, index) => (
              <Badge key={index} variant="secondary" className="text-sm">
                {skill.name}
              </Badge>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export function SkillsEditor({
  skills,
  onSave,
  onCancel,
  isSaving,
}: {
  skills: Skill[];
  onSave: (data: any) => void;
  onCancel: () => void;
  isSaving: boolean;
}) {
  const [skillsList, setSkillsList] = useState<Skill[]>(skills);

  const addSkill = () => {
    setSkillsList([
      ...skillsList,
      {
        name: "",
        category: "Technical",
      },
    ]);
  };

  const updateSkill = (index: number, field: keyof Skill, value: string) => {
    const updated = [...skillsList];
    updated[index] = { ...updated[index], [field]: value };
    setSkillsList(updated);
  };

  const removeSkill = (index: number) => {
    setSkillsList(skillsList.filter((_, i) => i !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({ skills: skillsList.filter((skill) => skill.name.trim()) });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-3">
        {skillsList.map((skill, index) => (
          <div key={index} className="flex gap-2 items-end">
            <div className="flex-1">
              <Input
                placeholder="Skill name"
                value={skill.name}
                onChange={(e) => updateSkill(index, "name", e.target.value)}
              />
            </div>
            <div className="w-32">
              <select
                value={skill.category}
                onChange={(e) =>
                  updateSkill(
                    index,
                    "category",
                    e.target.value as Skill["category"]
                  )
                }
                className="w-full px-3 py-2 border border-gray-200 rounded-md"
              >
                <option value="Technical">Technical</option>
                <option value="Framework">Framework</option>
                <option value="Tool">Tool</option>
                <option value="Language">Language</option>
                <option value="Soft">Soft Skill</option>
              </select>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => removeSkill(index)}
            >
              <Trash2 size={16} />
            </Button>
          </div>
        ))}
      </div>

      <Button type="button" variant="outline" onClick={addSkill}>
        <Plus size={16} />
        Add Skill
      </Button>

      <div className="flex justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={isSaving}
        >
          Cancel
        </Button>
        <Button type="submit" disabled={isSaving}>
          <Save size={16} />
          {isSaving ? "Saving..." : "Save"}
        </Button>
      </div>
    </form>
  );
}

// Experience Components
export function ExperienceDisplay({
  experience,
}: {
  experience: WorkExperience[];
}) {
  if (experience.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <p>No work experience added yet.</p>
        <p className="text-sm mt-2">
          Add your LaTeX resume to automatically extract experience.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {experience.map((exp, index) => (
        <div key={index} className="border-l-2 border-blue-200 pl-4">
          <div className="flex justify-between items-start mb-2">
            <div>
              <h4 className="font-semibold text-gray-900">{exp.position}</h4>
              <p className="text-blue-600 font-medium">{exp.company}</p>
              <p className="text-sm text-gray-500">
                {exp.location} | {exp.startDate} - {exp.endDate || "Present"}
              </p>
            </div>
            {exp.isCurrent && (
              <Badge variant="default" className="bg-green-100 text-green-800">
                Current
              </Badge>
            )}
          </div>
          {exp.description && (
            <p className="text-gray-600 mb-2">{exp.description}</p>
          )}
          {exp.descriptions.length > 0 && (
            <ul className="list-disc list-inside text-sm text-gray-600 space-y-1">
              {exp.descriptions.map((index, i) => (
                <li key={i}>{index}</li>
              ))}
            </ul>
          )}
          {exp.technologies && exp.technologies.length > 0 && (
            <div className="mt-2">
              <div className="flex flex-wrap gap-1">
                {exp.technologies.map((tech, i) => (
                  <Badge key={i} variant="outline" className="text-xs">
                    {tech}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

// Education Components
export function EducationDisplay({ education }: { education: Education[] }) {
  if (education.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <p>No education information added yet.</p>
        <p className="text-sm mt-2">
          Add your LaTeX resume to automatically extract education details.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {education.map((edu, index) => (
        <div key={index} className="border-l-2 border-green-200 pl-4">
          <h4 className="font-semibold text-gray-900">{edu.institution}</h4>
          <p className="text-green-600 font-medium">{edu.degree}</p>
          {edu.field && <p className="text-gray-600">Field: {edu.field}</p>}
          <p className="text-sm text-gray-500">
            {edu.location} | {edu.startDate} - {edu.endDate || "Present"}
          </p>
          {edu.gpa && <p className="text-sm text-gray-600">GPA: {edu.gpa}</p>}
          {edu.relevantCourses && edu.relevantCourses.length > 0 && (
            <div className="mt-2">
              <p className="text-sm font-medium text-gray-700">
                Relevant Courses:
              </p>
              <div className="flex flex-wrap gap-1 mt-1">
                {edu.relevantCourses.map((course, i) => (
                  <Badge key={i} variant="outline" className="text-xs">
                    {course}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

// Projects Components
export function ProjectsDisplay({ projects }: { projects: Project[] }) {
  if (projects.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <p>No projects added yet.</p>
        <p className="text-sm mt-2">
          Add your LaTeX resume to automatically extract project details.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {projects.map((project, index) => (
        <div key={index} className="border-l-2 border-purple-200 pl-4">
          <div className="flex justify-between items-start mb-2">
            <div>
              <h4 className="font-semibold text-gray-900 flex items-center gap-2">
                {project.name}
                {project.url && (
                  <a
                    href={project.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-500 hover:text-blue-700"
                  >
                    <ExternalLink size={16} />
                  </a>
                )}
              </h4>
              {/* <p className="text-sm text-gray-500">
                {project.startDate} - {project.endDate || "Ongoing"}
              </p> */}
            </div>
          </div>
          {project.descriptions && project.descriptions.length > 0 && (
            <ul className="list-disc list-inside text-sm text-gray-600 space-y-1 mb-2">
              {project.descriptions.map((desc, i) => (
                <li key={i} className="leading-relaxed">
                  {desc}
                </li>
              ))}
            </ul>
          )}
          {project.technologies.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {project.technologies.map((tech, i) => (
                <Badge key={i} variant="outline" className="text-xs">
                  {tech}
                </Badge>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

// Placeholder editor components (simplified for now)
export function ExperienceEditor({
  experience,
  onSave,
  onCancel,
  isSaving,
}: any) {
  return (
    <div className="text-center py-8 text-gray-500">
      <p>Experience editing coming soon!</p>
      <p className="text-sm mt-2">
        For now, edit your resume to update experience.
      </p>
      <Button onClick={onCancel} className="mt-4">
        Close
      </Button>
    </div>
  );
}

export function EducationEditor({
  education,
  onSave,
  onCancel,
  isSaving,
}: any) {
  return (
    <div className="text-center py-8 text-gray-500">
      <p>Education editing coming soon!</p>
      <p className="text-sm mt-2">
        For now, edit your resume to update education.
      </p>
      <Button onClick={onCancel} className="mt-4">
        Close
      </Button>
    </div>
  );
}

export function ProjectsEditor({ projects, onSave, onCancel, isSaving }: any) {
  return (
    <div className="text-center py-8 text-gray-500">
      <p>Projects editing coming soon!</p>
      <p className="text-sm mt-2">
        For now, edit your resume to update projects.
      </p>
      <Button onClick={onCancel} className="mt-4">
        Close
      </Button>
    </div>
  );
}
