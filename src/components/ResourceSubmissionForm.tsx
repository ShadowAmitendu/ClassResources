import * as React from "react";
import { ExternalLink, Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  BLANK_SUBMISSION_ISSUE_URL,
  CATEGORIES,
  PROGRAMS,
  SEMESTERS,
  buildSubmissionIssueUrl,
} from "@/lib/resources";
import type { ProgramId, SemesterId } from "@/types/resources";

interface ResourceSubmissionFormProps {
  defaultProgram?: ProgramId;
  defaultSemester?: SemesterId;
}

const SUBMISSION_CATEGORIES = [...CATEGORIES.map((c) => c.title), "Other"];

export function ResourceSubmissionForm({
  defaultProgram = "bba",
  defaultSemester = "1st",
}: ResourceSubmissionFormProps) {
  const [program, setProgram] = React.useState<ProgramId>(defaultProgram);
  const [semester, setSemester] = React.useState<SemesterId>(defaultSemester);
  const [category, setCategory] = React.useState<string>("Lecture notes");
  const [subject, setSubject] = React.useState<string>("");
  const [details, setDetails] = React.useState<string>("");
  const [errors, setErrors] = React.useState<{
    subject?: string;
    details?: string;
  }>({});

  const subjectRef = React.useRef<HTMLInputElement>(null);
  const detailsRef = React.useRef<HTMLTextAreaElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanSubject = subject.trim();
    const cleanDetails = details.trim();
    const nextErrors: { subject?: string; details?: string } = {};

    if (!cleanSubject) {
      nextErrors.subject = "Enter a subject name.";
    }
    if (!cleanDetails) {
      nextErrors.details = "Enter resource links or file details.";
    }

    if (nextErrors.subject || nextErrors.details) {
      setErrors(nextErrors);
      if (nextErrors.subject) subjectRef.current?.focus();
      else if (nextErrors.details) detailsRef.current?.focus();
      return;
    }

    setErrors({});
    const issueUrl = buildSubmissionIssueUrl({
      program,
      semester,
      category,
      subject: cleanSubject,
      details: cleanDetails,
    });

    window.open(issueUrl, "_blank", "noopener,noreferrer");
    toast.success("Opened pre-filled GitHub issue form");
  };

  return (
    <Card>
      <CardHeader className="pb-4">
        <CardTitle className="text-base">
          Submit {program.toUpperCase()} Resources
        </CardTitle>
        <CardDescription>
          Fill out this form to generate a pre-filled GitHub Issue. You can paste file links or attach PDFs directly on GitHub.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="sub-program">Program</Label>
              <Select
                value={program}
                onValueChange={(val) => setProgram(val as ProgramId)}
              >
                <SelectTrigger id="sub-program" className="h-9">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PROGRAMS.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="sub-semester">Semester</Label>
              <Select
                value={semester}
                onValueChange={(val) => setSemester(val as SemesterId)}
              >
                <SelectTrigger id="sub-semester" className="h-9">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SEMESTERS.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.short}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="sub-category">Category</Label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger id="sub-category" className="h-9">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SUBMISSION_CATEGORIES.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="sub-subject">Subject</Label>
            <Input
              ref={subjectRef}
              id="sub-subject"
              name="subject"
              value={subject}
              onChange={(e) => {
                setSubject(e.target.value);
                if (errors.subject) setErrors((prev) => ({ ...prev, subject: undefined }));
              }}
              placeholder={
                program === "bba"
                  ? "e.g. Principles of Management, Business Economics"
                  : "e.g. Machine Learning, Computer Networking"
              }
              aria-invalid={Boolean(errors.subject)}
              aria-describedby={errors.subject ? "sub-subject-error" : undefined}
              required
            />
            {errors.subject && (
              <p id="sub-subject-error" className="text-xs text-destructive">
                {errors.subject}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="sub-details">Resource details and links</Label>
            <Textarea
              ref={detailsRef}
              id="sub-details"
              name="details"
              value={details}
              onChange={(e) => {
                setDetails(e.target.value);
                if (errors.details) setErrors((prev) => ({ ...prev, details: undefined }));
              }}
              placeholder="Paste Google Drive / OneDrive links or describe the PDFs, module numbers, and exam year. You can also drag and drop PDFs into the GitHub issue after clicking Submit."
              aria-invalid={Boolean(errors.details)}
              aria-describedby={errors.details ? "sub-details-error" : undefined}
              required
            />
            {errors.details && (
              <p id="sub-details-error" className="text-xs text-destructive">
                {errors.details}
              </p>
            )}
          </div>

          <p className="text-xs text-muted-foreground">
            Banned files: executables (<code>.exe</code>, <code>.bat</code>,{" "}
            <code>.sh</code>, <code>.ps1</code>, <code>.msi</code>), system/temp
            files, pirated full textbooks, and password-protected archives are
            blocked.
          </p>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button type="submit" className="gap-2">
                  <Send className="size-4" fill="currentColor" fillOpacity={0.2} />
                  <span>Submit via GitHub Issue</span>
                </Button>
              </TooltipTrigger>
              <TooltipContent>Open a pre-filled GitHub issue</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button size="sm" asChild>
                  <a
                    href={BLANK_SUBMISSION_ISSUE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="gap-1.5 text-xs"
                  >
                    <span>Open blank GitHub form</span>
                    <ExternalLink className="size-3.5" />
                  </a>
                </Button>
              </TooltipTrigger>
              <TooltipContent>Open an empty GitHub submission form</TooltipContent>
            </Tooltip>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
