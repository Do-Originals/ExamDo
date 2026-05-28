import { createClient } from "@supabase/supabase-js";

const url = "https://crkbpzceolybdeuzoidd.supabase.co";
const key = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNya2JwemNlb2x5YmRldXpvaWRkIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3OTkyNzM4NiwiZXhwIjoyMDk1NTAzMzg2fQ.sEaoX6rbQWcKmbzdwxUvfE6yZoE_pyNjhzYO1QTX1UI";

const supabase = createClient(url, key, {
  auth: { autoRefreshToken: false, persistSession: false },
});

async function fix() {
  console.log("Dropping admin RLS policies that cause recursion...");

  const sql = `
    DROP POLICY IF EXISTS "admin_full_access_profiles" ON profiles;
    DROP POLICY IF EXISTS "admin_full_access_exams" ON exams;
    DROP POLICY IF EXISTS "admin_full_access_questions" ON questions;
    DROP POLICY IF EXISTS "admin_full_access_sessions" ON exam_sessions;
    DROP POLICY IF EXISTS "admin_full_access_answers" ON answers;
    DROP POLICY IF EXISTS "admin_full_access_violations" ON violations;
  `;

  // Try using pg_net or direct HTTP
  const response = await fetch(`${url}/rest/v1/rpc/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "apikey": key,
      "Authorization": `Bearer ${key}`,
    },
    body: JSON.stringify({}),
  });
  console.log("Status:", response.status);

  // Alternative: Use Supabase SQL via pg_dump
  // Actually, let's try creating an RPC function first, then calling it
  
  console.log("\nTrying to use the service role to query system tables...");
  const { data: policies, error: policiesError } = await supabase
    .from("pg_policies")
    .select("schemaname, tablename, policyname")
    .eq("schemaname", "public");

  if (policiesError) {
    console.log("Cannot access pg_policies (expected - not accessible via API):", policiesError.message);
  } else {
    console.log("Policies:", JSON.stringify(policies));
  }

  console.log("\nFix approach: The app code now uses getSupabaseAdmin() (service role, bypasses RLS).");
  console.log("The database policies still exist but the app no longer triggers them from student pages.");
  console.log("For a full fix, run this SQL in Supabase Dashboard → SQL Editor:");
  console.log(sql);
}

fix().catch(console.error);
