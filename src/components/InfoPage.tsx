import * as React from "react";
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
import { cn } from "@/lib/utils";

export interface InfoSection {
  title: string;
  badge: string;
  badgeVariant?: "default" | "secondary";
  highlight?: boolean;
  items: React.ReactNode[];
}

interface InfoPageProps {
  pageTitle: string;
  breadcrumbLabel: string;
  heading: string;
  description: string;
  sections: InfoSection[];
}

export function InfoPage({
  pageTitle,
  breadcrumbLabel,
  heading,
  description,
  sections,
}: InfoPageProps) {
  return (
    <Layout title="Class Resources" pageTitle={pageTitle} showBack>
      <div className="space-y-6">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link to="/" className="inline-flex items-center gap-1.5">
                  <Home className="size-3.5" fill="currentColor" fillOpacity={0.2} />
                  <span>Resources</span>
                </Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>{breadcrumbLabel}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <div className="space-y-1">
          <h2 className="text-2xl font-bold tracking-tight">{heading}</h2>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>

        <div className="flex flex-col gap-4">
          {sections.map((sec) => (
            <Card
              key={sec.title}
              className={cn(sec.highlight && "border-primary/40")}
            >
              <CardHeader className="flex-row flex-wrap items-center justify-between gap-2 space-y-0 pb-3">
                <CardTitle className="text-base">{sec.title}</CardTitle>
                <Badge variant={sec.badgeVariant ?? "secondary"} className="shrink-0">
                  {sec.badge}
                </Badge>
              </CardHeader>
              <CardContent>
                <ul className="list-disc pl-5 space-y-2 text-sm text-muted-foreground">
                  {sec.items.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </Layout>
  );
}
