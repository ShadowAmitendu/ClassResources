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

const SECTIONS: {
  title: string;
  badge: string;
  items: { lead?: string; text: string }[];
}[] = [
  {
    title: "What is Class Resources?",
    badge: "Overview",
    items: [
      {
        text: "Class Resources is a free, ad-free web platform and open academic archive dedicated to Bachelor of Computer Applications (BCA) students.",
      },
      {
        text: "It curates verified university syllabus documents, comprehensive module-wise lecture notes, continuous assessment submissions (CA1, CA2, PCA1), seminar presentations, and previous question papers into a fast, organized, and searchable interface.",
      },
    ],
  },
  {
    title: "Why This Site Was Built",
    badge: "Motivation",
    items: [
      {
        lead: "Eliminating Scattered Notes:",
        text: "Before this archive, student study materials were fragmented across dozens of WhatsApp chats, Telegram groups, temporary Google Drive links, and personal pen drives.",
      },
      {
        lead: "Reliable Exam Prep:",
        text: "Finding specific module notes or question papers days before an exam was stressful and time-consuming.",
      },
      {
        lead: "One Bookmarkable Hub:",
        text: "Class Resources unifies all semester resources under a structured hierarchy (1st through 8th semester), ensuring students can find exactly what they need in seconds.",
      },
    ],
  },
  {
    title: "Key Features",
    badge: "Features",
    items: [
      {
        lead: "1-Click Bulk ZIP Downloads:",
        text: "Download entire syllabus sections, subject notes, or assignment collections as clean ZIP archives in one click directly inside the browser using client-side JSZip.",
      },
      {
        lead: "Dual Explorer Modes:",
        text: "Switch seamlessly between Desktop Folder View with breadcrumb navigation and Tree View with hierarchical indent guide lines.",
      },
      {
        lead: "React + shadcn/ui & Radial Dark Mode:",
        text: "Built with React, TypeScript, Tailwind CSS, and shadcn/ui components with accessible contrast and a smooth radial bloom theme transition.",
      },
      {
        lead: "Blazing Fast & Offline Friendly:",
        text: "Powered by static JSON indexes and hosted on GitHub Pages with zero database bottlenecks, zero advertisements, and zero tracking cookies.",
      },
    ],
  },
];

export function AboutPage() {
  return (
    <Layout title="Class Resources" pageTitle="About" showBack>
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
              <BreadcrumbPage>About</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <div className="space-y-1">
          <h2 className="text-2xl font-bold tracking-tight">
            About Class Resources
          </h2>
          <p className="text-sm text-muted-foreground">
            A centralized, open-source academic repository designed for BCA students.
          </p>
        </div>

        <div className="flex flex-col gap-4">
          {SECTIONS.map((sec) => (
            <Card key={sec.title}>
              <CardHeader className="flex-row flex-wrap items-center justify-between gap-2 space-y-0 pb-3">
                <CardTitle className="text-base">{sec.title}</CardTitle>
                <Badge variant="secondary">{sec.badge}</Badge>
              </CardHeader>
              <CardContent>
                <ul className="list-disc pl-5 space-y-2 text-sm text-muted-foreground">
                  {sec.items.map((item, idx) => (
                    <li key={idx}>
                      {item.lead && (
                        <strong className="text-foreground">{item.lead} </strong>
                      )}
                      {item.text}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}

          <Card>
            <CardHeader className="flex-row flex-wrap items-center justify-between gap-2 space-y-0 pb-3">
              <CardTitle className="text-base">About the Author</CardTitle>
              <Badge variant="secondary">Creator</Badge>
            </CardHeader>
            <CardContent>
              <ul className="list-disc pl-5 space-y-2 text-sm text-muted-foreground">
                <li>
                  Class Resources was conceptualized, built, and is actively
                  maintained by{" "}
                  <strong className="text-foreground">
                    Amitendu Bikash Dhusiya
                  </strong>
                  , a BCA student and developer.
                </li>
                <li>
                  <strong className="text-foreground">Personal Website: </strong>
                  <a
                    href="https://amitendu.me"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline underline-offset-4 break-all"
                  >
                    https://amitendu.me
                  </a>
                </li>
                <li>
                  <strong className="text-foreground">GitHub: </strong>
                  <a
                    href="https://github.com/ShadowAmitendu"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline underline-offset-4 break-all"
                  >
                    @ShadowAmitendu
                  </a>
                </li>
                <li>
                  <strong className="text-foreground">Source Repository: </strong>
                  <a
                    href="https://github.com/ShadowAmitendu/ClassResources"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline underline-offset-4 break-all"
                  >
                    https://github.com/ShadowAmitendu/ClassResources
                  </a>
                </li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex-row flex-wrap items-center justify-between gap-2 space-y-0 pb-3">
              <CardTitle className="text-base">Get Involved & Contribute</CardTitle>
              <Badge variant="secondary">Community</Badge>
            </CardHeader>
            <CardContent>
              <ul className="list-disc pl-5 space-y-2 text-sm text-muted-foreground">
                <li>
                  Class Resources thrives on student collaboration! If you have
                  class notes, question papers, assignment solutions, or
                  syllabus updates for any semester, your contributions are
                  warmly welcomed.
                </li>
                <li>
                  Check out our{" "}
                  <Link
                    to="/terms"
                    className="text-primary hover:underline underline-offset-4"
                  >
                    Terms &amp; Usage Policy
                  </Link>{" "}
                  for sharing guidelines and attribution rules.
                </li>
                <li>
                  Submit resources or suggest improvements directly on GitHub
                  via our{" "}
                  <a
                    href="https://github.com/ShadowAmitendu/ClassResources/issues/new?template=resource-submission.yml"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline underline-offset-4"
                  >
                    Resource Submission Form
                  </a>
                  .
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
