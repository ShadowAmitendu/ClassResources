import { Bell, CalendarOff, Hammer, Upload } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { SemesterId } from "@/types/resources";

interface NoticeBannerProps {
  semester: SemesterId;
  totalFiles: number;
}

export function NoticeBanner({ semester, totalFiles }: NoticeBannerProps) {
  if (semester === "8th") {
    return (
      <Card className="mt-4 border-l-4 border-l-amber-500 p-5 sm:p-6">
        <div className="flex items-start gap-4">
          <div className="rounded-lg bg-amber-500/10 p-2.5 text-amber-600 dark:text-amber-400 shrink-0">
            <CalendarOff className="size-6" />
          </div>
          <div className="space-y-2">
            <h3 className="text-base font-semibold">
              8th Semester Syllabus Not Available
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              No syllabus has been given or announced by the university yet, so
              there is no way to curate or add 8th-semester resources at this
              time. Study materials will be added as soon as the official
              syllabus is published.
            </p>
            <div className="pt-1">
              <Button variant="outline" size="sm" asChild className="rounded-full">
                <a
                  href="https://github.com/ShadowAmitendu/ClassResources/issues/new?template=resource-submission.yml"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Bell className="size-4" />
                  Got syllabus updates? Let us know
                </a>
              </Button>
            </div>
          </div>
        </div>
      </Card>
    );
  }

  if (totalFiles === 0) {
    return (
      <Card className="mt-4 border-l-4 border-l-primary p-5 sm:p-6">
        <div className="flex items-start gap-4">
          <div className="rounded-lg bg-primary/10 p-2.5 text-primary shrink-0">
            <Hammer className="size-6" />
          </div>
          <div className="space-y-2">
            <h3 className="text-base font-semibold">Resources in Preparation</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Content for {semester.toUpperCase()} SEMESTER is going to be added
              later as files are collected, but without any guarantee of
              availability or specific timeline. Student contributions are
              always welcome!
            </p>
            <div className="pt-1">
              <Button variant="outline" size="sm" asChild className="rounded-full">
                <a
                  href="https://github.com/ShadowAmitendu/ClassResources/issues/new?template=resource-submission.yml"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Upload className="size-4" />
                  Contribute resources
                </a>
              </Button>
            </div>
          </div>
        </div>
      </Card>
    );
  }

  return null;
}
