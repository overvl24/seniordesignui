// core.js — shared Supabase helpers
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

// Your Supabase project
export const supabase = createClient(
  "https://kcluhlewilcqjzujgofd.supabase.co",
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtjbHVobGV3aWxjcWp6dWpnb2ZkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTc1MzYwMzIsImV4cCI6MjA3MzExMjAzMn0.oJsTN0b6rKSrYr9hHgs6NuME1Ar0q2n9fR4TdUq5wNs"
);

// Session helpers
export async function getSession() {
  const { data: { session } } = await supabase.auth.getSession();
  return session;
}
export async function requireAuth() {
  const s = await getSession();
  if (!s) window.location.href = "./index.html";
  return s;
}

// Hard-coded admin email
const ADMIN_EMAIL = "admin@msoe.edu";

/**
 * Role resolution:
 * - if email === ADMIN_EMAIL -> "admin"
 * - else if in students table -> "student"
 * - else if in professors table -> "teacher"
 * - else fall back to "teacher"
 * (User metadata "role" is ignored on purpose to keep it simple.)
 */
export async function getRole() {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) return null;
  const email = (session.user?.email || "").toLowerCase();

  // 1) Hard-coded admin
  if (email === ADMIN_EMAIL) return "admin";

  // 2) Student check
  const { data: sRow } = await supabase
    .from("students")
    .select("id")
    .eq("email", email)
    .limit(1);
  if (sRow && sRow.length) return "student";

  // 3) Teacher check
  const { data: pRow } = await supabase
    .from("professors")
    .select("email")
    .eq("email", email)
    .limit(1);
  if (pRow && pRow.length) return "teacher";

  // 4) Default
  return "teacher";
}

// URL param helper
export function q(name) {
  const u = new URL(window.location.href);
  return u.searchParams.get(name);
}
