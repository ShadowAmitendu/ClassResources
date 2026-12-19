import * as React from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { HomePage } from "@/pages/HomePage";

const AboutPage = React.lazy(() =>
  import("@/pages/AboutPage").then((m) => ({ default: m.AboutPage }))
);
const ChangelogPage = React.lazy(() =>
  import("@/pages/ChangelogPage").then((m) => ({ default: m.ChangelogPage }))
);
const TermsPage = React.lazy(() =>
  import("@/pages/TermsPage").then((m) => ({ default: m.TermsPage }))
);

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <TooltipProvider delayDuration={500} skipDelayDuration={200}>
        <BrowserRouter basename={import.meta.env.BASE_URL}>
          <React.Suspense
            fallback={
              <div className="min-h-screen flex items-center justify-center bg-background text-sm text-muted-foreground">
                Loading…
              </div>
            }
          >
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/index.html" element={<HomePage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/about.html" element={<AboutPage />} />
              <Route path="/changelog" element={<ChangelogPage />} />
              <Route path="/changelog.html" element={<ChangelogPage />} />
              <Route path="/terms" element={<TermsPage />} />
              <Route path="/terms.html" element={<TermsPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </React.Suspense>
          <Toaster position="bottom-center" />
        </BrowserRouter>
      </TooltipProvider>
    </MotionConfig>
  );
}

export default App;
