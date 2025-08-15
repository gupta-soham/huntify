import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Trash2, Plus, X } from "lucide-react";
import DatePicker from "@/components/ui/DatePicker";
import { toast } from "sonner";
import type {
  Skill,
  WorkExperience,
  Project,
  Education,
} from "@/lib/schemas/profile";

const emptyExperience = (): WorkExperience => ({
  id: crypto.randomUUID(),
  company: "",
  position: "",
  location: "",
  startDate: "",
  endDate: "",
  isCurrent: false,
  description: "",
  descriptions: [""],
  technologies: [],
});

const emptyEducation = (): Education => ({
  id: crypto.randomUUID(),
  institution: "",
  degree: "",
  field: "",
  location: "",
  startDate: "",
  endDate: "",
  gpa: "",
  honors: [],
  relevantCourses: [],
});

const emptyProject = (): Project => ({
  id: crypto.randomUUID(),
  name: "",
  descriptions: [""],
  technologies: [],
  url: "",
  githubUrl: "",
  role: "",
});

const emptySkill = (): Skill => ({
  name: "",
  category: "Technical" as const,
});

const SKILL_CATEGORIES = [
  "Technical",
  "Soft",
  "Language",
  "Tool",
  "Framework",
] as const;

interface ProfileEditDialogProps {
  open: boolean;
  section: string;
  formData: any;
  setFormData: (data: any) => void;
  onClose: () => void;
  onSave: () => void;
  isSaving: boolean;
}

const ProfileEditDialog: React.FC<ProfileEditDialogProps> = ({
  open,
  section,
  formData,
  setFormData,
  onClose,
  onSave,
  isSaving,
}) => {
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validatePersonalInfo = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.professionalSummary?.trim()) {
      newErrors.professionalSummary = "Professional summary is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = () => {
    if (section === "personalInfo" && !validatePersonalInfo()) {
      toast.error("Please fix the validation errors");
      return;
    }
    onSave();
  };

  let content = null;

  if (section === "personalInfo") {
    content = (
      <div className="space-y-6 py-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="phone">Phone Number</Label>
            <Input
              id="phone"
              placeholder="+1 (555) 123-4567"
              value={formData.phone || ""}
              onChange={(e) =>
                setFormData({ ...formData, phone: e.target.value })
              }
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="location">Location</Label>
            <Input
              id="location"
              placeholder="City, State/Country"
              value={formData.location || ""}
              onChange={(e) =>
                setFormData({ ...formData, location: e.target.value })
              }
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="professionalSummary">
            Professional Summary <span className="text-red-500">*</span>
          </Label>
          <Textarea
            id="professionalSummary"
            placeholder="Write a compelling professional summary that highlights your key skills, experience and career objectives..."
            value={formData.professionalSummary || ""}
            onChange={(e) => {
              setFormData({ ...formData, professionalSummary: e.target.value });
              if (errors.professionalSummary && e.target.value.trim()) {
                setErrors({ ...errors, professionalSummary: "" });
              }
            }}
            rows={4}
            className={errors.professionalSummary ? "border-red-500" : ""}
          />
          {errors.professionalSummary && (
            <p className="text-sm text-red-500">{errors.professionalSummary}</p>
          )}
          <p className="text-sm text-muted-foreground">
            This summary will be used in your cover letters and resume. Make it
            impactful!
          </p>
        </div>
      </div>
    );
  } else if (section === "skills") {
    content = (
      <div className="space-y-6 py-4">
        <div className="space-y-4">
          {Array.isArray(formData) && formData.length > 0 ? (
            formData.map((skill, idx) => (
              <Card key={idx} className="p-4">
                <CardContent className="p-0">
                  <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-end">
                    <div className="space-y-2 flex-1 min-w-0">
                      <Label htmlFor={`skill-name-${idx}`}>Skill Name</Label>
                      <Input
                        id={`skill-name-${idx}`}
                        placeholder="e.g., JavaScript, Project Management"
                        value={skill?.name || ""}
                        onChange={(e) => {
                          const updated = [...formData];
                          updated[idx] = {
                            ...updated[idx],
                            name: e.target.value,
                          };
                          setFormData(updated);
                        }}
                        disabled={isSaving}
                        className="w-full"
                      />
                    </div>
                    <div className="space-y-2 w-full sm:w-auto sm:min-w-[200px]">
                      <Label htmlFor={`skill-category-${idx}`}>Category</Label>
                      <div className="flex gap-2">
                        <Select
                          value={skill?.category || "Technical"}
                          onValueChange={(value) => {
                            const updated = [...formData];
                            updated[idx] = { ...updated[idx], category: value };
                            setFormData(updated);
                          }}
                          disabled={isSaving}
                        >
                          <SelectTrigger className="flex-1 min-w-0">
                            <SelectValue placeholder="Select category" />
                          </SelectTrigger>
                          <SelectContent>
                            {SKILL_CATEGORIES.map((category) => (
                              <SelectItem key={category} value={category}>
                                {category}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => {
                            const updated = formData.filter(
                              (_, i) => i !== idx
                            );
                            setFormData(updated);
                          }}
                          disabled={isSaving}
                          className="shrink-0"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <p>No skills added yet. Click "Add Skill" to get started.</p>
            </div>
          )}
        </div>

        <Button
          variant="outline"
          onClick={() =>
            setFormData([
              ...(Array.isArray(formData) ? formData : []),
              emptySkill(),
            ])
          }
          disabled={isSaving}
          className="w-full"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Skill
        </Button>
      </div>
    );
  } else if (section === "experience") {
    content = (
      <div className="space-y-6 py-4">
        <div className="space-y-6">
          {Array.isArray(formData) && formData.length > 0 ? (
            formData.map((exp, idx) => (
              <Card key={exp.id || idx} className="p-6">
                <CardContent className="p-0 space-y-4">
                  <div className="flex justify-between items-start">
                    <h4 className="font-medium text-lg">
                      Experience #{idx + 1}
                    </h4>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => {
                        const updated = formData.filter((_, i) => i !== idx);
                        setFormData(updated);
                      }}
                      disabled={isSaving}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor={`exp-company-${idx}`}>Company</Label>
                      <Input
                        id={`exp-company-${idx}`}
                        placeholder="Company Name"
                        value={exp.company || ""}
                        onChange={(e) => {
                          const updated = [...formData];
                          updated[idx] = {
                            ...updated[idx],
                            company: e.target.value,
                          };
                          setFormData(updated);
                        }}
                        disabled={isSaving}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor={`exp-position-${idx}`}>Position</Label>
                      <Input
                        id={`exp-position-${idx}`}
                        placeholder="Job Title"
                        value={exp.position || ""}
                        onChange={(e) => {
                          const updated = [...formData];
                          updated[idx] = {
                            ...updated[idx],
                            position: e.target.value,
                          };
                          setFormData(updated);
                        }}
                        disabled={isSaving}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor={`exp-location-${idx}`}>Location</Label>
                    <Input
                      id={`exp-location-${idx}`}
                      placeholder="City, State/Country"
                      value={exp.location || ""}
                      onChange={(e) => {
                        const updated = [...formData];
                        updated[idx] = {
                          ...updated[idx],
                          location: e.target.value,
                        };
                        setFormData(updated);
                      }}
                      disabled={isSaving}
                    />
                  </div>

                  <div className="space-y-4">
                    <div className="flex flex-col sm:flex-row gap-4">
                      <div className="space-y-2 flex-1 min-w-0">
                        <Label>Start Date</Label>
                        <DatePicker
                          value={exp.startDate || ""}
                          onChange={(val) => {
                            const updated = [...formData];
                            updated[idx] = { ...updated[idx], startDate: val };
                            setFormData(updated);
                          }}
                          placeholder="Start Date"
                          allowFuture={false}
                          disabled={isSaving}
                        />
                      </div>
                      <div className="space-y-2 flex-1 min-w-0">
                        <Label>End Date</Label>
                        <DatePicker
                          value={exp.endDate || ""}
                          onChange={(val) => {
                            const updated = [...formData];
                            updated[idx] = { ...updated[idx], endDate: val };
                            setFormData(updated);
                          }}
                          placeholder="End Date"
                          allowFuture={false}
                          disabled={exp.isCurrent || isSaving}
                        />
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id={`exp-current-${idx}`}
                        checked={exp.isCurrent || false}
                        onChange={(e) => {
                          const updated = [...formData];
                          updated[idx] = {
                            ...updated[idx],
                            isCurrent: e.target.checked,
                            endDate: e.target.checked
                              ? ""
                              : updated[idx].endDate,
                          };
                          setFormData(updated);
                        }}
                        disabled={isSaving}
                        className="rounded"
                      />
                      <Label htmlFor={`exp-current-${idx}`} className="text-sm">
                        Current Position
                      </Label>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor={`exp-description-${idx}`}>
                      Job Summary
                    </Label>
                    <Textarea
                      id={`exp-description-${idx}`}
                      placeholder="Brief overview of your role and responsibilities..."
                      value={exp.description || ""}
                      onChange={(e) => {
                        const updated = [...formData];
                        updated[idx] = {
                          ...updated[idx],
                          description: e.target.value,
                        };
                        setFormData(updated);
                      }}
                      rows={2}
                      disabled={isSaving}
                    />
                  </div>

                  <div className="space-y-3">
                    <Label>Key Achievements & Responsibilities</Label>
                    {exp.descriptions?.map((desc: string, dIdx: number) => (
                      <div key={dIdx} className="flex gap-2">
                        <Input
                          placeholder={`Achievement or responsibility ${dIdx + 1}`}
                          value={desc}
                          onChange={(e) => {
                            const updated = [...formData];
                            updated[idx] = {
                              ...updated[idx],
                              descriptions: [
                                ...(updated[idx].descriptions || []),
                              ],
                            };
                            updated[idx].descriptions[dIdx] = e.target.value;
                            setFormData(updated);
                          }}
                          disabled={isSaving}
                          className="flex-1"
                        />
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => {
                            const updated = [...formData];
                            updated[idx] = {
                              ...updated[idx],
                              descriptions: [
                                ...(updated[idx].descriptions || []),
                              ],
                            };
                            updated[idx].descriptions.splice(dIdx, 1);
                            setFormData(updated);
                          }}
                          disabled={isSaving}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const updated = [...formData];
                        updated[idx] = {
                          ...updated[idx],
                          descriptions: [
                            ...(updated[idx].descriptions || []),
                            "",
                          ],
                        };
                        setFormData(updated);
                      }}
                      disabled={isSaving}
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Add Achievement
                    </Button>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor={`exp-technologies-${idx}`}>
                      Technologies Used
                    </Label>
                    <Input
                      id={`exp-technologies-${idx}`}
                      placeholder="React, Node.js, PostgreSQL, AWS..."
                      value={exp.technologies?.join(", ") || ""}
                      onChange={(e) => {
                        const updated = [...formData];
                        updated[idx] = {
                          ...updated[idx],
                          technologies: e.target.value
                            .split(",")
                            .map((s) => s.trim())
                            .filter(Boolean),
                        };
                        setFormData(updated);
                      }}
                      disabled={isSaving}
                    />
                    <p className="text-sm text-muted-foreground">
                      Separate technologies with commas
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <p>
                No work experience added yet. Click "Add Experience" to get
                started.
              </p>
            </div>
          )}
        </div>

        <Button
          variant="outline"
          onClick={() =>
            setFormData([
              ...(Array.isArray(formData) ? formData : []),
              emptyExperience(),
            ])
          }
          disabled={isSaving}
          className="w-full"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Experience
        </Button>
      </div>
    );
  } else if (section === "education") {
    content = (
      <div className="space-y-6 py-4">
        <div className="space-y-6">
          {Array.isArray(formData) && formData.length > 0 ? (
            formData.map((edu, idx) => (
              <Card key={edu.id || idx} className="p-6">
                <CardContent className="p-0 space-y-4">
                  <div className="flex justify-between items-start">
                    <h4 className="font-medium text-lg">
                      Education #{idx + 1}
                    </h4>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => {
                        const updated = formData.filter((_, i) => i !== idx);
                        setFormData(updated);
                      }}
                      disabled={isSaving}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor={`edu-institution-${idx}`}>
                        Institution
                      </Label>
                      <Input
                        id={`edu-institution-${idx}`}
                        placeholder="University/College Name"
                        value={edu.institution || ""}
                        onChange={(e) => {
                          const updated = [...formData];
                          updated[idx] = {
                            ...updated[idx],
                            institution: e.target.value,
                          };
                          setFormData(updated);
                        }}
                        disabled={isSaving}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor={`edu-degree-${idx}`}>Degree</Label>
                      <Input
                        id={`edu-degree-${idx}`}
                        placeholder="Bachelor's, Master's, PhD, etc."
                        value={edu.degree || ""}
                        onChange={(e) => {
                          const updated = [...formData];
                          updated[idx] = {
                            ...updated[idx],
                            degree: e.target.value,
                          };
                          setFormData(updated);
                        }}
                        disabled={isSaving}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor={`edu-field-${idx}`}>Field of Study</Label>
                      <Input
                        id={`edu-field-${idx}`}
                        placeholder="Computer Science, Business, etc."
                        value={edu.field || ""}
                        onChange={(e) => {
                          const updated = [...formData];
                          updated[idx] = {
                            ...updated[idx],
                            field: e.target.value,
                          };
                          setFormData(updated);
                        }}
                        disabled={isSaving}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor={`edu-location-${idx}`}>Location</Label>
                      <Input
                        id={`edu-location-${idx}`}
                        placeholder="City, State/Country"
                        value={edu.location || ""}
                        onChange={(e) => {
                          const updated = [...formData];
                          updated[idx] = {
                            ...updated[idx],
                            location: e.target.value,
                          };
                          setFormData(updated);
                        }}
                        disabled={isSaving}
                      />
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-4">
                    <div className="space-y-2 flex-1 min-w-0">
                      <Label>Start Date</Label>
                      <DatePicker
                        value={edu.startDate || ""}
                        onChange={(val) => {
                          const updated = [...formData];
                          updated[idx] = { ...updated[idx], startDate: val };
                          setFormData(updated);
                        }}
                        placeholder="Start Date"
                        allowFuture={true}
                        disabled={isSaving}
                      />
                    </div>
                    <div className="space-y-2 flex-1 min-w-0">
                      <Label>End Date</Label>
                      <DatePicker
                        value={edu.endDate || ""}
                        onChange={(val) => {
                          const updated = [...formData];
                          updated[idx] = { ...updated[idx], endDate: val };
                          setFormData(updated);
                        }}
                        placeholder="End Date"
                        allowFuture={true}
                        disabled={isSaving}
                      />
                    </div>
                    <div className="space-y-2 w-full sm:w-32">
                      <Label htmlFor={`edu-gpa-${idx}`}>GPA (Optional)</Label>
                      <Input
                        id={`edu-gpa-${idx}`}
                        placeholder="3.8/4.0"
                        value={edu.gpa || ""}
                        onChange={(e) => {
                          const updated = [...formData];
                          updated[idx] = {
                            ...updated[idx],
                            gpa: e.target.value,
                          };
                          setFormData(updated);
                        }}
                        disabled={isSaving}
                      />
                    </div>
                  </div>

                  <div className="space-y-3">
                    <Label>Honors & Awards</Label>
                    {edu.honors?.map((honor: string, hIdx: number) => (
                      <div key={hIdx} className="flex gap-2">
                        <Input
                          placeholder={`Honor or award ${hIdx + 1}`}
                          value={honor}
                          onChange={(e) => {
                            const updated = [...formData];
                            updated[idx] = {
                              ...updated[idx],
                              honors: [...(updated[idx].honors || [])],
                            };
                            updated[idx].honors[hIdx] = e.target.value;
                            setFormData(updated);
                          }}
                          disabled={isSaving}
                          className="flex-1"
                        />
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => {
                            const updated = [...formData];
                            updated[idx] = {
                              ...updated[idx],
                              honors: [...(updated[idx].honors || [])],
                            };
                            updated[idx].honors.splice(hIdx, 1);
                            setFormData(updated);
                          }}
                          disabled={isSaving}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const updated = [...formData];
                        updated[idx] = {
                          ...updated[idx],
                          honors: [...(updated[idx].honors || []), ""],
                        };
                        setFormData(updated);
                      }}
                      disabled={isSaving}
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Add Honor
                    </Button>
                  </div>

                  <div className="space-y-3">
                    <Label>Relevant Courses</Label>
                    {edu.relevantCourses?.map(
                      (course: string, cIdx: number) => (
                        <div key={cIdx} className="flex gap-2">
                          <Input
                            placeholder={`Course ${cIdx + 1}`}
                            value={course}
                            onChange={(e) => {
                              const updated = [...formData];
                              updated[idx] = {
                                ...updated[idx],
                                relevantCourses: [
                                  ...(updated[idx].relevantCourses || []),
                                ],
                              };
                              updated[idx].relevantCourses[cIdx] =
                                e.target.value;
                              setFormData(updated);
                            }}
                            disabled={isSaving}
                            className="flex-1"
                          />
                          <Button
                            variant="outline"
                            size="icon"
                            onClick={() => {
                              const updated = [...formData];
                              updated[idx] = {
                                ...updated[idx],
                                relevantCourses: [
                                  ...(updated[idx].relevantCourses || []),
                                ],
                              };
                              updated[idx].relevantCourses.splice(cIdx, 1);
                              setFormData(updated);
                            }}
                            disabled={isSaving}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      )
                    )}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const updated = [...formData];
                        updated[idx] = {
                          ...updated[idx],
                          relevantCourses: [
                            ...(updated[idx].relevantCourses || []),
                            "",
                          ],
                        };
                        setFormData(updated);
                      }}
                      disabled={isSaving}
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Add Course
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <p>
                No education added yet. Click "Add Education" to get started.
              </p>
            </div>
          )}
        </div>

        <Button
          variant="outline"
          onClick={() =>
            setFormData([
              ...(Array.isArray(formData) ? formData : []),
              emptyEducation(),
            ])
          }
          disabled={isSaving}
          className="w-full"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Education
        </Button>
      </div>
    );
  } else if (section === "projects") {
    content = (
      <div className="space-y-6 py-4">
        <div className="space-y-6">
          {Array.isArray(formData) && formData.length > 0 ? (
            formData.map((proj, idx) => (
              <Card key={proj.id || idx} className="p-6">
                <CardContent className="p-0 space-y-4">
                  <div className="flex justify-between items-start">
                    <h4 className="font-medium text-lg">Project #{idx + 1}</h4>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => {
                        const updated = formData.filter((_, i) => i !== idx);
                        setFormData(updated);
                      }}
                      disabled={isSaving}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor={`proj-name-${idx}`}>Project Name</Label>
                      <Input
                        id={`proj-name-${idx}`}
                        placeholder="My Awesome Project"
                        value={proj.name || ""}
                        onChange={(e) => {
                          const updated = [...formData];
                          updated[idx] = {
                            ...updated[idx],
                            name: e.target.value,
                          };
                          setFormData(updated);
                        }}
                        disabled={isSaving}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor={`proj-role-${idx}`}>Your Role</Label>
                      <Input
                        id={`proj-role-${idx}`}
                        placeholder="Lead Developer, Team Member, etc."
                        value={proj.role || ""}
                        onChange={(e) => {
                          const updated = [...formData];
                          updated[idx] = {
                            ...updated[idx],
                            role: e.target.value,
                          };
                          setFormData(updated);
                        }}
                        disabled={isSaving}
                      />
                    </div>
                  </div>

                  <div className="space-y-3">
                    <Label>Project Description & Achievements</Label>
                    {proj.descriptions?.map((desc: string, dIdx: number) => (
                      <div key={dIdx} className="flex gap-2">
                        <Input
                          placeholder={`Description or achievement ${dIdx + 1}`}
                          value={desc}
                          onChange={(e) => {
                            const updated = [...formData];
                            updated[idx] = {
                              ...updated[idx],
                              descriptions: [
                                ...(updated[idx].descriptions || []),
                              ],
                            };
                            updated[idx].descriptions[dIdx] = e.target.value;
                            setFormData(updated);
                          }}
                          disabled={isSaving}
                          className="flex-1"
                        />
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => {
                            const updated = [...formData];
                            updated[idx] = {
                              ...updated[idx],
                              descriptions: [
                                ...(updated[idx].descriptions || []),
                              ],
                            };
                            updated[idx].descriptions.splice(dIdx, 1);
                            setFormData(updated);
                          }}
                          disabled={isSaving}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const updated = [...formData];
                        updated[idx] = {
                          ...updated[idx],
                          descriptions: [
                            ...(updated[idx].descriptions || []),
                            "",
                          ],
                        };
                        setFormData(updated);
                      }}
                      disabled={isSaving}
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Add Description
                    </Button>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor={`proj-technologies-${idx}`}>
                      Technologies Used
                    </Label>
                    <Input
                      id={`proj-technologies-${idx}`}
                      placeholder="React, Node.js, MongoDB, Docker..."
                      value={proj.technologies?.join(", ") || ""}
                      onChange={(e) => {
                        const updated = [...formData];
                        updated[idx] = {
                          ...updated[idx],
                          technologies: e.target.value
                            .split(",")
                            .map((s) => s.trim())
                            .filter(Boolean),
                        };
                        setFormData(updated);
                      }}
                      disabled={isSaving}
                    />
                    <p className="text-sm text-muted-foreground">
                      Separate technologies with commas
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor={`proj-url-${idx}`}>Live Demo URL</Label>
                      <Input
                        id={`proj-url-${idx}`}
                        type="url"
                        placeholder="https://myproject.com"
                        value={proj.url || ""}
                        onChange={(e) => {
                          const updated = [...formData];
                          updated[idx] = {
                            ...updated[idx],
                            url: e.target.value,
                          };
                          setFormData(updated);
                        }}
                        disabled={isSaving}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor={`proj-github-${idx}`}>
                        GitHub Repository
                      </Label>
                      <Input
                        id={`proj-github-${idx}`}
                        type="url"
                        placeholder="https://github.com/username/repo"
                        value={proj.githubUrl || ""}
                        onChange={(e) => {
                          const updated = [...formData];
                          updated[idx] = {
                            ...updated[idx],
                            githubUrl: e.target.value,
                          };
                          setFormData(updated);
                        }}
                        disabled={isSaving}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <p>No projects added yet. Click "Add Project" to get started.</p>
            </div>
          )}
        </div>

        <Button
          variant="outline"
          onClick={() =>
            setFormData([
              ...(Array.isArray(formData) ? formData : []),
              emptyProject(),
            ])
          }
          disabled={isSaving}
          className="w-full"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Project
        </Button>
      </div>
    );
  }
  const getSectionTitle = () => {
    switch (section) {
      case "personalInfo":
        return "Personal Information";
      case "skills":
        return "Skills & Expertise";
      case "experience":
        return "Work Experience";
      case "education":
        return "Education";
      case "projects":
        return "Projects";
      default:
        return "Edit Section";
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader className="flex-shrink-0">
          <DialogTitle className="text-xl font-semibold">
            {getSectionTitle()}
          </DialogTitle>
          {section === "personalInfo" && (
            <p className="text-sm text-muted-foreground">
              Update your basic information and professional summary
            </p>
          )}
        </DialogHeader>

        <div className="flex-1 overflow-y-auto overflow-x-hidden px-1">
          <div className="min-w-0">{content}</div>
        </div>

        <DialogFooter className="flex-shrink-0 gap-2">
          <Button variant="outline" onClick={onClose} disabled={isSaving}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={isSaving}>
            {isSaving ? "Saving..." : "Save Changes"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ProfileEditDialog;
