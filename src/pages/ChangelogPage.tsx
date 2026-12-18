import { Link } from "react-router-dom";
import { Home } from "lucide-react";
import { Layout } from "@/components/Layout";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export function ChangelogPage() {
  return (
    <Layout title="Class Resources" pageTitle="Changelog" showBack>
      <div className="space-y-6">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link to="/" className="inline-flex items-center gap-1.5">
                  <Home className="size-3.5" />
                  <span>Resources</span>
                </Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Changelog</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <div className="space-y-1">
          <h2 className="text-2xl font-bold tracking-tight">
            Project Timeline & Updates
          </h2>
          <p className="text-sm text-muted-foreground">
            Detailed history of resource additions, syllabus updates, exam materials, and website enhancements.
          </p>
        </div>

        <div className="flex flex-col gap-4">
          <Card>
            <CardHeader className="flex-row flex-wrap items-start justify-between gap-2 space-y-0 pb-3">
              <CardTitle className="text-base">
                React + shadcn/ui Frontend Architecture
              </CardTitle>
              <Badge variant="default" className="shrink-0">
                December 18, 2026
              </Badge>
            </CardHeader>
            <CardContent>
              <ul className="list-disc pl-5 space-y-1.5 text-sm text-muted-foreground">
                <li>
                  <strong className="text-foreground">Modern React Stack:</strong> Rebuilt the entire frontend with React 19, TypeScript, Vite, Tailwind CSS v4, and shadcn/ui components.
                </li>
                <li>
                  <strong className="text-foreground">Desktop File Explorer & Tree View:</strong> Upgraded Folder View with clickable folder cards, file extension badges, breadcrumb navigation, and Tree View with nested guide lines.
                </li>
                <li>
                  <strong className="text-foreground">Accessible UI Primitives:</strong> Integrated Radix UI Tabs, Select, and Sonner toast notifications while preserving the radial View Transitions dark mode toggle.
                </li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex-row flex-wrap items-start justify-between gap-2 space-y-0 pb-3">
              <CardTitle className="text-base">
                Material Design 3 Theme & Explorer Upgrades
              </CardTitle>
              <Badge variant="secondary" className="shrink-0">
                November 23, 2026
              </Badge>
            </CardHeader>
            <CardContent>
              <ul className="list-disc pl-5 space-y-1.5 text-sm text-muted-foreground">
                <li>
                  <strong className="text-foreground">File Explorer Folder View:</strong> Added desktop-style folder cards, file tiles, breadcrumb address bar, and live search filtering.
                </li>
                <li>
                  <strong className="text-foreground">GitHub Community Standards:</strong> Added <code>LICENSE</code>, <code>CODE_OF_CONDUCT.md</code>, <code>CONTRIBUTING.md</code>, <code>SECURITY.md</code>, and <code>README.md</code>.
                </li>
                <li>
                  <strong className="text-foreground">Nested Tree Indent Lines:</strong> Added visual file explorer tree guide lines for nested folders.
                </li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex-row flex-wrap items-start justify-between gap-2 space-y-0 pb-3">
              <CardTitle className="text-base">
                UI Modernization & Semester Reorganization
              </CardTitle>
              <Badge variant="secondary" className="shrink-0">
                November 23, 2026
              </Badge>
            </CardHeader>
            <CardContent>
              <ul className="list-disc pl-5 space-y-1.5 text-sm text-muted-foreground">
                <li>
                  <strong className="text-foreground">Standardized Directory Hierarchy:</strong> Reorganized repository folders into clean <code>bca/semesters/[1st-8th]/[syllabus|notes|assignments|question-papers]</code> layout.
                </li>
                <li>
                  <strong className="text-foreground">Dynamic Semester Generator:</strong> Overhauled <code>generate.py</code> to produce individual per-semester JSON indices (<code>1st.json</code> through <code>8th.json</code>).
                </li>
                <li>
                  <strong className="text-foreground">Semester Status Notices:</strong> Added notices for semesters under preparation and 8th-semester syllabus availability.
                </li>
                <li>
                  <strong className="text-foreground">Terms & Attribution:</strong> Added{" "}
                  <Link to="/terms" className="text-primary hover:underline underline-offset-4">
                    Terms &amp; Conditions
                  </Link>{" "}
                  detailing educational permissions and mandatory author attribution.
                </li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex-row flex-wrap items-start justify-between gap-2 space-y-0 pb-3">
              <CardTitle className="text-base">
                7th Semester Major Notes Expansion
              </CardTitle>
              <Badge variant="secondary" className="shrink-0">
                October 31, 2026
              </Badge>
            </CardHeader>
            <CardContent>
              <ul className="list-disc pl-5 space-y-1.5 text-sm text-muted-foreground">
                <li>
                  <strong className="text-foreground">Strategic Management:</strong> Added <code>SM All Modules.pdf</code> and <code>SM Module 1.pdf</code> under 7th Semester notes.
                </li>
                <li>
                  <strong className="text-foreground">Machine Learning:</strong> Added <code>ML Module 1.pdf</code> through <code>ML Module 5.pdf</code>.
                </li>
                <li>
                  <strong className="text-foreground">CyberSecurity:</strong> Added <code>Module 5.pdf</code>.
                </li>
                <li>
                  <strong className="text-foreground">Consumer Behaviour:</strong> Added <code>CB Module 1.pdf</code> through <code>CB Module 6.pdf</code>.
                </li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex-row flex-wrap items-start justify-between gap-2 space-y-0 pb-3">
              <CardTitle className="text-base">
                Research Methodology & CyberSecurity Notes
              </CardTitle>
              <Badge variant="secondary" className="shrink-0">
                October 30, 2026
              </Badge>
            </CardHeader>
            <CardContent>
              <ul className="list-disc pl-5 space-y-1.5 text-sm text-muted-foreground">
                <li>
                  <strong className="text-foreground">Research Methodology:</strong> Added <code>RM Module 1.pdf</code> through <code>RM Module 6.pdf</code>.
                </li>
                <li>
                  <strong className="text-foreground">CyberSecurity:</strong> Added <code>Module 1.pdf</code> through <code>Module 4.pdf</code>.
                </li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex-row flex-wrap items-start justify-between gap-2 space-y-0 pb-3">
              <CardTitle className="text-base">
                7th Semester Launch & Syllabus
              </CardTitle>
              <Badge variant="secondary" className="shrink-0">
                August 4 – 5, 2026
              </Badge>
            </CardHeader>
            <CardContent>
              <ul className="list-disc pl-5 space-y-1.5 text-sm text-muted-foreground">
                <li>
                  <strong className="text-foreground">7th Semester Syllabus:</strong> Uploaded official <code>BCA(H) Seventh Semester Syllabus.pdf</code>.
                </li>
                <li>
                  <strong className="text-foreground">Introductory Notes:</strong> Added initial Machine Learning, Research Methodology, and Strategic Management notes.
                </li>
                <li>
                  <strong className="text-foreground">Multi-Semester Navigation:</strong> Added navigation tabs to switch between 6th and 7th semesters.
                </li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex-row flex-wrap items-start justify-between gap-2 space-y-0 pb-3">
              <CardTitle className="text-base">
                6th Semester Exam Prep Notes & Dark Mode
              </CardTitle>
              <Badge variant="secondary" className="shrink-0">
                June 5 – 22, 2026
              </Badge>
            </CardHeader>
            <CardContent>
              <ul className="list-disc pl-5 space-y-1.5 text-sm text-muted-foreground">
                <li>
                  <strong className="text-foreground">Computer Networking:</strong> Full exam prep bundle (<code>Module 1.pdf</code> – <code>Module 7.pdf</code>) + acronyms notes.
                </li>
                <li>
                  <strong className="text-foreground">Java EE / Advanced Java:</strong> Added exam notes covering <code>Module 1.pdf</code> – <code>Module 6.pdf</code>.
                </li>
                <li>
                  <strong className="text-foreground">UNIX and Shell Programming:</strong> Complete module notes (M1–M8).
                </li>
                <li>
                  <strong className="text-foreground">Minor Subjects:</strong> Career Planning &amp; Management (M1–M4) and Customer Relationship Management (M1–M5).
                </li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex-row flex-wrap items-start justify-between gap-2 space-y-0 pb-3">
              <CardTitle className="text-base">
                Project Genesis, CA1/CA2 Assignments & Syllabus
              </CardTitle>
              <Badge variant="secondary" className="shrink-0">
                January 25 – March 25, 2026
              </Badge>
            </CardHeader>
            <CardContent>
              <ul className="list-disc pl-5 space-y-1.5 text-sm text-muted-foreground">
                <li>
                  <strong className="text-foreground">Repository Creation:</strong> Initial project commit with responsive viewer, 6th Semester syllabus, and <code>generate.py</code>.
                </li>
                <li>
                  <strong className="text-foreground">CA1, CA2 &amp; PCA1:</strong> Added continuous assessment submissions and seminar presentation decks across 6th semester subjects.
                </li>
                <li>
                  <strong className="text-foreground">Core Subject Guides:</strong> Added compiled <code>Java EE.pdf</code> and <code>UNIX AND SHELL PROGRAMMING.pdf</code>.
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
