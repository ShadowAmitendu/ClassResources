import { motion } from "framer-motion";
import { Bell, CalendarOff, Hammer, Upload } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import type { SemesterId } from "@/types/resources";

interface NoticeBannerProps {
  semester: SemesterId;
  totalFiles: number;
}

export function NoticeBanner({ semester, totalFiles }: NoticeBannerProps) {
  if (semester === "8th") {
    return (
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
      >
        <Alert variant="warning" className="mt-4 p-5">
          <CalendarOff className="size-5" />
          <AlertTitle className="text-base">
            8th Semester Syllabus Not Available
          </AlertTitle>
          <AlertDescription className="mt-1.5 space-y-3">
            <p>
              No syllabus has been given or announced by the university yet, so
              there is no way to curate or add 8th-semester resources at this
              time. Study materials will be added as soon as the official
              syllabus is published.
            </p>
            <div>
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
          </AlertDescription>
        </Alert>
      </motion.div>
    );
  }

  if (totalFiles === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
      >
        <Alert variant="info" className="mt-4 p-5">
          <Hammer className="size-5" />
          <AlertTitle className="text-base">Resources in Preparation</AlertTitle>
          <AlertDescription className="mt-1.5 space-y-3">
            <p>
              Content for {semester.toUpperCase()} SEMESTER is going to be added
              later as files are collected, but without any guarantee of
              availability or specific timeline. Student contributions are always
              welcome!
            </p>
            <div>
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
          </AlertDescription>
        </Alert>
      </motion.div>
    );
  }

  return null;
}
