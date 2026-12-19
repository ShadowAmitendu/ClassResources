import { Link } from "react-router-dom";
import { InfoPage, type InfoSection } from "@/components/InfoPage";

const CHANGELOG_SECTIONS: InfoSection[] = [
  {
    title: "React + shadcn/ui Frontend Architecture",
    badge: "December 18, 2026",
    badgeVariant: "default",
    items: [
      <>
        <strong className="text-foreground">Modern React Stack:</strong> Rebuilt
        the entire frontend with React 19, TypeScript, Vite, Tailwind CSS v4,
        and shadcn/ui Lyra components.
      </>,
      <>
        <strong className="text-foreground">File Tree &amp; Multi-Select ZIPs:</strong>{" "}
        Added banded tree rows, right-click context menus, checkbox selection
        with bulk ZIP downloads, and BBA Coming Soon submission support.
      </>,
      <>
        <strong className="text-foreground">Accessibility &amp; Contrast:</strong>{" "}
        Upgraded WCAG 2.2 AA contrast ratios, skip navigation, keyboard focus
        indicators, and accessible form validation.
      </>,
    ],
  },
  {
    title: "Material Design 3 Theme & Explorer Upgrades",
    badge: "November 23, 2026",
    items: [
      <>
        <strong className="text-foreground">GitHub Community Standards:</strong>{" "}
        Added <code>LICENSE</code>, <code>CODE_OF_CONDUCT.md</code>,{" "}
        <code>CONTRIBUTING.md</code>, <code>SECURITY.md</code>, and{" "}
        <code>README.md</code>.
      </>,
      <>
        <strong className="text-foreground">Nested Tree Indent Lines:</strong>{" "}
        Added visual file explorer tree guide lines for nested folders.
      </>,
    ],
  },
  {
    title: "UI Modernization & Semester Reorganization",
    badge: "November 23, 2026",
    items: [
      <>
        <strong className="text-foreground">Standardized Directory Hierarchy:</strong>{" "}
        Reorganized repository folders into clean{" "}
        <code>bca/semesters/[1st-8th]/[syllabus|notes|assignments|question-papers]</code>{" "}
        layout.
      </>,
      <>
        <strong className="text-foreground">Dynamic Semester Generator:</strong>{" "}
        Updated <code>generate.py</code> to produce individual per-semester JSON
        indices (<code>1st.json</code> through <code>8th.json</code>).
      </>,
      <>
        <strong className="text-foreground">Terms &amp; Attribution:</strong>{" "}
        Added{" "}
        <Link
          to="/terms"
          className="text-primary hover:underline underline-offset-4"
        >
          Terms &amp; Conditions
        </Link>{" "}
        detailing educational permissions and mandatory author attribution.
      </>,
    ],
  },
  {
    title: "7th Semester Major Notes Expansion",
    badge: "October 31, 2026",
    items: [
      <>
        <strong className="text-foreground">Strategic Management:</strong> Added{" "}
        <code>SM All Modules.pdf</code> and <code>SM Module 1.pdf</code> under
        7th Semester notes.
      </>,
      <>
        <strong className="text-foreground">Machine Learning:</strong> Added{" "}
        <code>ML Module 1.pdf</code> through <code>ML Module 5.pdf</code>.
      </>,
      <>
        <strong className="text-foreground">CyberSecurity:</strong> Added{" "}
        <code>Module 5.pdf</code>.
      </>,
      <>
        <strong className="text-foreground">Consumer Behaviour:</strong> Added{" "}
        <code>CB Module 1.pdf</code> through <code>CB Module 6.pdf</code>.
      </>,
    ],
  },
  {
    title: "Research Methodology & CyberSecurity Notes",
    badge: "October 30, 2026",
    items: [
      <>
        <strong className="text-foreground">Research Methodology:</strong> Added{" "}
        <code>RM Module 1.pdf</code> through <code>RM Module 6.pdf</code>.
      </>,
      <>
        <strong className="text-foreground">CyberSecurity:</strong> Added{" "}
        <code>Module 1.pdf</code> through <code>Module 4.pdf</code>.
      </>,
    ],
  },
  {
    title: "7th Semester Launch & Syllabus",
    badge: "August 4 to 5, 2026",
    items: [
      <>
        <strong className="text-foreground">7th Semester Syllabus:</strong>{" "}
        Uploaded official <code>BCA(H) Seventh Semester Syllabus.pdf</code>.
      </>,
      <>
        <strong className="text-foreground">Introductory Notes:</strong> Added
        initial Machine Learning, Research Methodology, and Strategic Management
        notes.
      </>,
    ],
  },
  {
    title: "6th Semester Exam Prep Notes & Dark Mode",
    badge: "June 5 to 22, 2026",
    items: [
      <>
        <strong className="text-foreground">Computer Networking:</strong> Full
        exam prep bundle (<code>Module 1.pdf</code> to <code>Module 7.pdf</code>)
        and acronyms notes.
      </>,
      <>
        <strong className="text-foreground">Java EE / Advanced Java:</strong>{" "}
        Added exam notes covering <code>Module 1.pdf</code> to{" "}
        <code>Module 6.pdf</code>.
      </>,
      <>
        <strong className="text-foreground">UNIX and Shell Programming:</strong>{" "}
        Complete module notes (M1 to M8).
      </>,
      <>
        <strong className="text-foreground">Minor Subjects:</strong> Career
        Planning &amp; Management (M1 to M4) and Customer Relationship Management
        (M1 to M5).
      </>,
    ],
  },
  {
    title: "Project Genesis, CA1/CA2 Assignments & Syllabus",
    badge: "January 25 to March 25, 2026",
    items: [
      <>
        <strong className="text-foreground">Repository Creation:</strong> Initial
        project commit with responsive viewer, 6th Semester syllabus, and{" "}
        <code>generate.py</code>.
      </>,
      <>
        <strong className="text-foreground">CA1, CA2 &amp; PCA1:</strong>{" "}
        Added continuous assessment submissions and seminar presentation decks
        across 6th semester subjects.
      </>,
      <>
        <strong className="text-foreground">Core Subject Guides:</strong> Added
        compiled <code>Java EE.pdf</code> and{" "}
        <code>UNIX AND SHELL PROGRAMMING.pdf</code>.
      </>,
    ],
  },
];

export function ChangelogPage() {
  return (
    <InfoPage
      pageTitle="Changelog"
      breadcrumbLabel="Changelog"
      heading="Project Timeline & Updates"
      description="Detailed history of resource additions, syllabus updates, exam materials, and website enhancements."
      sections={CHANGELOG_SECTIONS}
    />
  );
}
