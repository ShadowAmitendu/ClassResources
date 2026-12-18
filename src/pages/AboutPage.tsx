import { Link } from "react-router-dom";
import { InfoPage, type InfoSection } from "@/components/InfoPage";
import { BLANK_SUBMISSION_ISSUE_URL, GITHUB_REPO_URL } from "@/lib/resources";

const ABOUT_SECTIONS: InfoSection[] = [
  {
    title: "What is Class Resources?",
    badge: "Overview",
    items: [
      <>
        Class Resources is a free, ad-free web platform and open academic
        archive dedicated to Bachelor of Computer Applications (BCA) and BBA
        students.
      </>,
      <>
        It curates verified university syllabus documents, comprehensive
        module-wise lecture notes, continuous assessment submissions (CA1, CA2,
        PCA1), seminar presentations, and previous question papers into a fast,
        organized, and searchable interface.
      </>,
    ],
  },
  {
    title: "Why This Site Was Built",
    badge: "Motivation",
    items: [
      <>
        <strong className="text-foreground">Eliminating Scattered Notes: </strong>
        Before this archive, student study materials were fragmented across
        dozens of WhatsApp chats, Telegram groups, temporary Google Drive links,
        and personal pen drives.
      </>,
      <>
        <strong className="text-foreground">Reliable Exam Prep: </strong>
        Finding specific module notes or question papers days before an exam was
        stressful and time-consuming.
      </>,
      <>
        <strong className="text-foreground">One Bookmarkable Hub: </strong>
        Class Resources unifies all semester resources under a structured
        hierarchy (1st through 8th semester), ensuring students can find
        exactly what they need in seconds.
      </>,
    ],
  },
  {
    title: "Key Features",
    badge: "Features",
    items: [
      <>
        <strong className="text-foreground">1-Click Bulk ZIP Downloads: </strong>
        Download entire categories, specific folders, or checked files as clean
        ZIP archives directly in the browser using client-side JSZip.
      </>,
      <>
        <strong className="text-foreground">Interactive File Tree Explorer: </strong>
        Expandable nested folders with hierarchical guide lines, right-click
        context menus, and real-time file filtering.
      </>,
      <>
        <strong className="text-foreground">React + shadcn/ui &amp; Radial Dark Mode: </strong>
        Built with React, TypeScript, Tailwind CSS, and shadcn/ui Lyra
        components with accessible WCAG 2.2 AA contrast and a radial bloom
        theme transition.
      </>,
      <>
        <strong className="text-foreground">Fast &amp; Static Hosted: </strong>
        Powered by static JSON indexes and hosted on GitHub Pages with zero
        database bottlenecks, zero advertisements, and zero tracking cookies.
      </>,
    ],
  },
  {
    title: "About the Author",
    badge: "Creator",
    items: [
      <>
        Class Resources was conceptualized, built, and is actively maintained by{" "}
        <strong className="text-foreground">Amitendu Bikash Dhusiya</strong>, a
        BCA student and developer.
      </>,
      <>
        <strong className="text-foreground">Personal Website: </strong>
        <a
          href="https://amitendu.me"
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary hover:underline underline-offset-4 break-all"
        >
          https://amitendu.me
        </a>
      </>,
      <>
        <strong className="text-foreground">GitHub: </strong>
        <a
          href="https://github.com/ShadowAmitendu"
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary hover:underline underline-offset-4 break-all"
        >
          @ShadowAmitendu
        </a>
      </>,
      <>
        <strong className="text-foreground">Source Repository: </strong>
        <a
          href={GITHUB_REPO_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary hover:underline underline-offset-4 break-all"
        >
          {GITHUB_REPO_URL}
        </a>
      </>,
    ],
  },
  {
    title: "Get Involved & Contribute",
    badge: "Community",
    items: [
      <>
        Class Resources thrives on student collaboration. If you have class
        notes, question papers, assignment solutions, or syllabus updates for
        any semester, your contributions are warmly welcomed.
      </>,
      <>
        Check out our{" "}
        <Link
          to="/terms"
          className="text-primary hover:underline underline-offset-4"
        >
          Terms &amp; Usage Policy
        </Link>{" "}
        for sharing guidelines and attribution rules.
      </>,
      <>
        Submit resources or suggest improvements directly on GitHub via our{" "}
        <a
          href={BLANK_SUBMISSION_ISSUE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary hover:underline underline-offset-4"
        >
          Resource Submission Form
        </a>
        .
      </>,
    ],
  },
];

export function AboutPage() {
  return (
    <InfoPage
      pageTitle="About"
      breadcrumbLabel="About"
      heading="About Class Resources"
      description="A centralized, open-source academic repository designed for BCA & BBA students."
      sections={ABOUT_SECTIONS}
    />
  );
}
