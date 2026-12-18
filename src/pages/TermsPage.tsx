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

export function TermsPage() {
  return (
    <Layout title="Class Resources" pageTitle="Terms & Conditions" showBack>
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
              <BreadcrumbPage>Terms &amp; Conditions</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <div className="space-y-1">
          <h2 className="text-2xl font-bold tracking-tight">
            Terms of Use & Attribution Policy
          </h2>
          <p className="text-sm text-muted-foreground">
            Please read these guidelines carefully before using, sharing, or referencing any materials from Class Resources.
          </p>
        </div>

        <div className="flex flex-col gap-4">
          <Card>
            <CardHeader className="flex-row flex-wrap items-center justify-between gap-2 space-y-0 pb-3">
              <CardTitle className="text-base">
                1. Purpose & Educational Intent
              </CardTitle>
              <Badge variant="secondary">Overview</Badge>
            </CardHeader>
            <CardContent>
              <ul className="list-disc pl-5 space-y-2 text-sm text-muted-foreground">
                <li>
                  Class Resources is an independent, non-profit academic initiative created and maintained by{" "}
                  <strong className="text-foreground">Amitendu Bikash Dhusiya</strong>.
                </li>
                <li>
                  The repository hosts BCA syllabus copies, lecture notes, continuous assessment submissions (CA1/CA2), exam presentations, and question papers intended exclusively for educational study and exam preparation.
                </li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex-row flex-wrap items-center justify-between gap-2 space-y-0 pb-3">
              <CardTitle className="text-base">
                2. What You Can Do (Permitted Use)
              </CardTitle>
              <Badge variant="secondary">Permissions</Badge>
            </CardHeader>
            <CardContent>
              <ul className="list-disc pl-5 space-y-2 text-sm text-muted-foreground">
                <li>
                  <strong className="text-foreground">Personal Study & Reference:</strong> You are free to view, download, read, and print any files for your individual learning, homework assistance, revision, and examination preparations.
                </li>
                <li>
                  <strong className="text-foreground">Sharing with Classmates:</strong> You may share individual files or direct website links with college peers, student study circles, and teachers.
                </li>
                <li>
                  <strong className="text-foreground">Contributing Content:</strong> You are welcomed and encouraged to suggest corrections, add missing question papers, or submit notes for any BCA semester via our GitHub repository.
                </li>
              </ul>
            </CardContent>
          </Card>

          <Card className="border-primary/40">
            <CardHeader className="flex-row flex-wrap items-center justify-between gap-2 space-y-0 pb-3">
              <CardTitle className="text-base">
                3. Mandatory Attribution (&ldquo;Must Tag Me&rdquo;)
              </CardTitle>
              <Badge variant="default">Attribution Requirement</Badge>
            </CardHeader>
            <CardContent>
              <ul className="list-disc pl-5 space-y-2 text-sm text-muted-foreground">
                <li>
                  If you share, redistribute, re-host, mirror, or feature any notes, presentations, or materials from this repository on any website, study portal, drive, social media platform, messaging channel (e.g., WhatsApp, Telegram, Discord), or public forum,{" "}
                  <strong className="text-foreground">
                    you MUST provide clear attribution and tag the author
                  </strong>
                  :
                </li>
                <li>
                  <strong className="text-foreground">Author: </strong>
                  Amitendu Bikash Dhusiya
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
                  <strong className="text-foreground">GitHub Profile: </strong>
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
                  <strong className="text-foreground">Project Repository: </strong>
                  <a
                    href="https://github.com/ShadowAmitendu/ClassResources"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline underline-offset-4 break-all"
                  >
                    https://github.com/ShadowAmitendu/ClassResources
                  </a>
                </li>
                <li>
                  You must NOT remove any author watermarks, headers, signatures, or metadata embedded in PDFs, presentations, or source code.
                </li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex-row flex-wrap items-center justify-between gap-2 space-y-0 pb-3">
              <CardTitle className="text-base">
                4. Restrictions & Commercial Prohibition
              </CardTitle>
              <Badge variant="secondary">Restrictions</Badge>
            </CardHeader>
            <CardContent>
              <ul className="list-disc pl-5 space-y-2 text-sm text-muted-foreground">
                <li>
                  <strong className="text-foreground">No Commercial Exploitation:</strong> You may NOT sell, license, rent, monetize, or bundle these resources into paid packages, ad-shortened download links, or subscription-gated platforms.
                </li>
                <li>
                  <strong className="text-foreground">Academic Integrity:</strong> Assignment solutions and presentation slide decks are shared strictly as reference guides to help students learn concepts. Do not plagiarize or submit assignments verbatim without understanding the work.
                </li>
                <li>
                  <strong className="text-foreground">Banned Files:</strong> Executables (<code>.exe</code>, <code>.bat</code>, <code>.sh</code>, <code>.ps1</code>, <code>.msi</code>, <code>.dll</code>), system/temp files (<code>Thumbs.db</code>, <code>.DS_Store</code>, <code>.tmp</code>), password-protected archives, and pirated full textbooks are strictly prohibited and automatically excluded.
                </li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex-row flex-wrap items-center justify-between gap-2 space-y-0 pb-3">
              <CardTitle className="text-base">
                5. No Guarantees & Content Availability
              </CardTitle>
              <Badge variant="secondary">Disclaimer</Badge>
            </CardHeader>
            <CardContent>
              <ul className="list-disc pl-5 space-y-2 text-sm text-muted-foreground">
                <li>
                  <strong className="text-foreground">Resources in Preparation:</strong> Content for earlier semesters (1st through 5th) and upcoming semesters is curated on a volunteer basis as materials become available.{" "}
                  <strong className="text-foreground">
                    No guarantee of completeness, availability dates, or full subject coverage is provided.
                  </strong>
                </li>
                <li>
                  <strong className="text-foreground">8th Semester Content:</strong> The university has not officially provided or released an 8th-semester syllabus yet; consequently, no syllabus or course materials can be curated or guaranteed until official curricula are published.
                </li>
                <li>
                  <strong className="text-foreground">As-Is Basis:</strong> All files are shared on an &ldquo;as-is&rdquo; and &ldquo;as-available&rdquo; basis without warranties of any kind. Users are advised to cross-check syllabi and class guidelines with official college circulars.
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
