import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);

  // Redirect if not logged in
  if (!session) {
    redirect("/login?callbackUrl=/admin");
  }

  // Redirect if not admin
  if (session.user.role !== "admin") {
    redirect("/?error=unauthorized");
  }

  return (
    <div>
      {/* Optional: Add admin-specific layout/sidebar here */}
      {children}
    </div>
  );
}