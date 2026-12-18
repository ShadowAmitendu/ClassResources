import { InfoPage, type InfoSection } from "@/components/InfoPage";
import { GITHUB_REPO_URL } from "@/lib/resources";

const TERMS_SECTIONS: InfoSection[] = [
  {
    title: "1. Purpose & Educational Intent",
    badge: "Overview",
    items: [
      <>
        Class Resources is an independent, non-profit academic initiative
        created and maintained by{" "}
        <strong className="text-foreground">Amitendu Bikash Dhusiya</strong>.
      </>,
      <>
        The repository hosts BCA and BBA syllabus copies, lecture notes,
        continuous assessment submissions (CA1/CA2), exam presentations, and
        question papers intended exclusively for educational study and exam
        preparation.
      </>,
    ],
  },
  {
    title: "2. What You Can Do (Permitted Use)",
    badge: "Permissions",
    items: [
      <>
        <strong className="text-foreground">Personal Study &amp; Reference:</strong>{" "}
        You are free to view, download, read, and print any files for your
        individual learning, homework assistance, revision, and examination
        preparations.
      </>,
      <>
        <strong className="text-foreground">Sharing with Classmates:</strong>{" "}
        You may share individual files or direct website links with college
        peers, student study circles, and teachers.
      </>,
      <>
        <strong className="text-foreground">Contributing Content:</strong> You are
        welcomed and encouraged to suggest corrections, add missing question
        papers, or submit notes for any semester via our GitHub repository.
      </>,
    ],
  },
  {
    title: '3. Mandatory Attribution ("Must Tag Me")',
    badge: "Attribution Requirement",
    badgeVariant: "default",
    highlight: true,
    items: [
      <>
        If you share, redistribute, re-host, mirror, or feature any notes,
        presentations, or materials from this repository on any website, study
        portal, drive, social media platform, messaging channel, or public
        forum,{" "}
        <strong className="text-foreground">
          you MUST provide clear attribution and tag the author
        </strong>
        :
      </>,
      <>
        <strong className="text-foreground">Author: </strong>
        Amitendu Bikash Dhusiya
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
        <strong className="text-foreground">GitHub Profile: </strong>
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
        <strong className="text-foreground">Project Repository: </strong>
        <a
          href={GITHUB_REPO_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary hover:underline underline-offset-4 break-all"
        >
          {GITHUB_REPO_URL}
        </a>
      </>,
      <>
        You must NOT remove any author watermarks, headers, signatures, or
        metadata embedded in PDFs, presentations, or source code.
      </>,
    ],
  },
  {
    title: "4. Restrictions & Commercial Prohibition",
    badge: "Restrictions",
    items: [
      <>
        <strong className="text-foreground">No Commercial Exploitation:</strong>{" "}
        You may NOT sell, license, rent, monetize, or bundle these resources
        into paid packages, ad-shortened download links, or subscription-gated
        platforms.
      </>,
      <>
        <strong className="text-foreground">Academic Integrity:</strong>{" "}
        Assignment solutions and presentation slide decks are shared strictly as
        reference guides to help students learn concepts. Do not plagiarize or
        submit assignments verbatim without understanding the work.
      </>,
      <>
        <strong className="text-foreground">Banned Files:</strong> Executables (
        <code>.exe</code>, <code>.bat</code>, <code>.sh</code>,{" "}
        <code>.ps1</code>, <code>.msi</code>, <code>.dll</code>), system/temp
        files (<code>Thumbs.db</code>, <code>.DS_Store</code>, <code>.tmp</code>
        ), password-protected archives, and pirated full textbooks are strictly
        prohibited and automatically excluded.
      </>,
    ],
  },
  {
    title: "5. No Guarantees & Content Availability",
    badge: "Disclaimer",
    items: [
      <>
        <strong className="text-foreground">Resources in Preparation:</strong>{" "}
        Content for earlier and upcoming semesters is curated on a volunteer
        basis as materials become available.{" "}
        <strong className="text-foreground">
          No guarantee of completeness, availability dates, or full subject
          coverage is provided.
        </strong>
      </>,
      <>
        <strong className="text-foreground">8th Semester Content:</strong> The
        university has not officially provided or released an 8th-semester
        syllabus yet; consequently, no syllabus or course materials can be
        curated or guaranteed until official curricula are published.
      </>,
      <>
        <strong className="text-foreground">As-Is Basis:</strong> All files are
        shared on an &ldquo;as-is&rdquo; and &ldquo;as-available&rdquo; basis
        without warranties of any kind. Users are advised to cross-check
        syllabi and class guidelines with official college circulars.
      </>,
    ],
  },
];

export function TermsPage() {
  return (
    <InfoPage
      pageTitle="Terms & Conditions"
      breadcrumbLabel="Terms & Conditions"
      heading="Terms of Use & Attribution Policy"
      description="Please read these guidelines carefully before using, sharing, or referencing any materials from Class Resources."
      sections={TERMS_SECTIONS}
    />
  );
}
