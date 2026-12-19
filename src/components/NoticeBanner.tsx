import { motion } from "framer-motion";
import { Bell, CalendarOff, Clock, Hammer, Upload } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { ResourceSubmissionForm } from "@/components/ResourceSubmissionForm";
import { BLANK_SUBMISSION_ISSUE_URL } from "@/lib/resources";
import { DURATION_UI, EASE_OUT } from "@/lib/motion";
import type { ProgramId, SemesterId } from "@/types/resources";

interface NoticeBannerProps {
  program: ProgramId;
  semester: SemesterId;
  totalFiles: number;
}

export function NoticeBanner({
  program,
  semester,
  totalFiles,
}: NoticeBannerProps) {
  if (program === "bba" && totalFiles === 0) {
    return (
      <div className="space-y-4">
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: DURATION_UI, ease: EASE_OUT }}
        >
          <Alert variant="info" className="p-5">
            <Clock className="size-5" />
            <div className="col-start-2 flex flex-wrap items-center gap-2">
              <AlertTitle className="text-base">
                BBA Resources Coming Soon
              </AlertTitle>
              <Badge variant="secondary" className="text-[11px]">
                Coming soon
              </Badge>
            </div>
            <AlertDescription className="mt-1.5 space-y-2">
              <p>
                Content is coming soon for {semester.toUpperCase()} SEMESTER.
                No BBA study materials have been added yet, and more content is
                being prepared.
              </p>
              <p className="text-xs text-muted-foreground">
                Have BBA syllabus copies, lecture notes, assignments, or past
                question papers? Submit them below via GitHub Issue.
              </p>
            </AlertDescription>
          </Alert>
        </motion.div>

        <ResourceSubmissionForm
          key={`${program}-${semester}`}
          defaultProgram={program}
          defaultSemester={semester}
        />
      </div>
    );
  }

  if (program === "bca" && semester === "8th") {
    return (
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: DURATION_UI, ease: EASE_OUT }}
      >
        <Alert variant="warning" className="mt-4 p-5">
          <CalendarOff className="size-5" />
          <AlertTitle className="text-base">
            8th Semester Syllabus Not Available
          </AlertTitle>
          <AlertDescription className="mt-1.5 space-y-3">
            <p>
              No syllabus has been given or announced by the university yet, so
              there is no way to add 8th-semester resources at this time. Study
              materials will be added once the official syllabus is published.
            </p>
            <div>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button size="sm" asChild>
                    <a
                      href={BLANK_SUBMISSION_ISSUE_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Bell className="size-4" />
                      Got syllabus updates? Let us know
                    </a>
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Open a GitHub issue with syllabus updates</TooltipContent>
              </Tooltip>
            </div>
          </AlertDescription>
        </Alert>
      </motion.div>
    );
  }

  if (totalFiles === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: DURATION_UI, ease: EASE_OUT }}
      >
        <Alert variant="info" className="mt-4 p-5">
          <Hammer className="size-5" />
          <AlertTitle className="text-base">Resources in Preparation</AlertTitle>
          <AlertDescription className="mt-1.5 space-y-3">
            <p>
              Content for {program.toUpperCase()} {semester.toUpperCase()} SEMESTER is going to be added
              later as files are collected, without any guarantee of
              availability or specific timeline. Student contributions are welcome.
            </p>
            <div>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button size="sm" asChild>
                    <a
                      href={BLANK_SUBMISSION_ISSUE_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Upload className="size-4" />
                      Contribute resources
                    </a>
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Open a GitHub issue to contribute files</TooltipContent>
              </Tooltip>
            </div>
          </AlertDescription>
        </Alert>
      </motion.div>
    );
  }

  return null;
}
