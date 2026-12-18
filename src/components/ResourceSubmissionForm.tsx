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
import { PROGRAMS, SEMESTERS } from "@/lib/resources";
import type { ProgramId, SemesterId } from "@/types/resources";

interface ResourceSubmissionFormProps {
  defaultProgram?: ProgramId;
  defaultSemester?: SemesterId;
}

const SUBMISSION_CATEGORIES = [
  "Syllabus",
  "Lecture notes",
  "Assignments",
  "Question papers",
  "Other",
];

export function ResourceSubmissionForm({
  defaultProgram = "bba",
  defaultSemester = "1st",
}: ResourceSubmissionFormProps) {
  const [program, setProgram] = React.useState<ProgramId>(defaultProgram);
  const [semester, setSemester] = React.useState<SemesterId>(defaultSemester);
  const [category, setCategory] = React.useState<string>("Lecture notes");
  const [subject, setSubject] = React.useState<string>("");
  const [details, setDetails] = React.useState<string>("");

  React.useEffect(() => {
    setProgram(defaultProgram);
  }, [defaultProgram]);

  React.useEffect(() => {
    setSemester(defaultSemester);
  }, [defaultSemester]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanSubject = subject.trim();
    const cleanDetails = details.trim();
    if (!cleanSubject || !cleanDetails) {
      toast.error("Please enter both a subject name and resource details.");
      return;
    }

    const params = new URLSearchParams({
      template: "resource-submission.yml",
      title: `[Resource] [${program.toUpperCase()} ${semester}] ${cleanSubject}`,
      program: program.toUpperCase(),
      semester,
      category,
      subject: cleanSubject,
      resources: cleanDetails,
    });

    const issueUrl = `https://github.com/ShadowAmitendu/ClassResources/issues/new?${params.toString()}`;
    window.open(issueUrl, "_blank", "noopener,noreferrer");
    toast.success("Opened pre-filled GitHub issue form");
  };

  return (
    <Card>
      <CardHeader className="pb-4">
        <CardTitle className="text-base">Submit {program.toUpperCase()} Resources</CardTitle>
        <CardDescription>
          Fill out this form to generate a pre-filled GitHub Issue. You can paste file links or attach PDFs directly on GitHub.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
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
              id="sub-subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder={
                program === "bba"
                  ? "e.g. Principles of Management, Business Economics"
                  : "e.g. Machine Learning, Computer Networking"
              }
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="sub-details">Resource details and links</Label>
            <Textarea
              id="sub-details"
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Paste Google Drive / OneDrive links or describe the PDFs, module numbers, and exam year. You can also drag and drop PDFs into the GitHub issue after clicking Submit."
              required
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <Button type="submit" className="gap-2">
              <Send className="size-4" />
              <span>Submit via GitHub Issue</span>
            </Button>

            <Button variant="ghost" size="sm" asChild>
              <a
                href="https://github.com/ShadowAmitendu/ClassResources/issues/new?template=resource-submission.yml"
                target="_blank"
                rel="noopener noreferrer"
                className="gap-1.5 text-xs text-muted-foreground"
              >
                <span>Open blank GitHub form</span>
                <ExternalLink className="size-3.5" />
              </a>
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
