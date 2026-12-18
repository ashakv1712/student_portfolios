export type Student = {
  id: string;
  name: string;
  slug: string;
  headline: string | null;
  bio: string | null;
  avatar_url: string | null;
  listed: boolean;
  created_at: string;
  updated_at: string;
};

export type Project = {
  id: string;
  student_id: string;
  title: string;
  slug: string;
  summary: string | null;
  description: string | null;
  image_url: string | null;
  live_url: string | null;
  github_url: string | null;
  tags: string[];
  position: number;
  created_at: string;
  updated_at: string;
};

export type StudentWithProjects = Student & { projects: Project[] };
