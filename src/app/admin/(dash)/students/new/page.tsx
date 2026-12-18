import Link from "next/link";
import { StudentForm } from "@/components/admin/student-form";
import { BackIcon } from "@/components/icons";

export default function NewStudentPage() {
  return (
    <div className="max-w-3xl">
      <Link href="/admin" className="inline-flex items-center gap-1 text-sm font-semibold text-slate hover:text-ink">
        <BackIcon /> Students
      </Link>
      <h1 className="mt-4 font-display text-4xl font-extrabold tracking-tight">Add a student</h1>
      <p className="mt-1 mb-10 text-slate">After saving you can add their projects.</p>
      <StudentForm />
    </div>
  );
}
