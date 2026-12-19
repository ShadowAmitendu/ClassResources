export type ProgramId = "bca" | "bba";

export type SemesterId =
  | "1st"
  | "2nd"
  | "3rd"
  | "4th"
  | "5th"
  | "6th"
  | "7th"
  | "8th";

export type CategoryId =
  | "syllabus"
  | "notes"
  | "assignments"
  | "question-papers";

export interface ResourceFile {
  type: "file";
  name: string;
  path: string;
  url: string;
  size?: number;
}

export interface ResourceDir {
  type: "dir";
  name: string;
  path: string;
  children: ResourceNode[];
}

export type ResourceNode = ResourceFile | ResourceDir;

export interface SemesterData {
  metadata?: {
    lastUpdated?: string;
  };
  syllabus?: ResourceNode[];
  notes?: ResourceNode[];
  assignments?: ResourceNode[];
  "question-papers"?: ResourceNode[];
}
