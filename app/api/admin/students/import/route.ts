import { NextResponse } from "next/server";
import Papa from "papaparse";
import { generatePassword } from "@/lib/credentials";
import { isRouteResponse, requireRouteRole } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { importStudentRowSchema } from "@/lib/validations";

type CsvRequest = {
  csv: string;
};

type CreatedStudent = {
  id: string;
  name: string;
  email: string;
  password: string;
  batch: string;
  row: number;
};

type FailedImport = {
  row: number;
  reason: string;
};

function isCsvRequest(value: unknown): value is CsvRequest {
  return typeof value === "object" && value !== null && "csv" in value && typeof value.csv === "string";
}

export async function POST(request: Request) {
  const auth = await requireRouteRole("admin");
  if (isRouteResponse(auth)) return auth.response;

  const body: unknown = await request.json();
  if (!isCsvRequest(body)) {
    return NextResponse.json({ error: "CSV text is required." }, { status: 422 });
  }

  const parsedCsv = Papa.parse<Record<string, string>>(body.csv, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (header) => header.trim(),
  });

  const parseFailures: FailedImport[] = parsedCsv.errors.map((error) => ({
    row: error.row ?? 0,
    reason: error.message,
  }));

  const supabaseAdmin = getSupabaseAdmin();

  const tasks = parsedCsv.data.map(async (row, index): Promise<{ created?: CreatedStudent; failed?: FailedImport }> => {
    const rowNumber = index + 2;
    const validated = importStudentRowSchema.safeParse(row);

    if (!validated.success) {
      return {
        failed: {
          row: rowNumber,
          reason: validated.error.errors.map((issue) => issue.message).join(", "),
        },
      };
    }

    const input = validated.data;
    const password = generatePassword(input.full_name);

    const { data: authUser, error: authError } = await supabaseAdmin.auth.admin.createUser({
      email: input.email,
      password,
      email_confirm: true,
      user_metadata: {
        full_name: input.full_name,
      },
    });

    if (authError || !authUser.user) {
      return {
        failed: {
          row: rowNumber,
          reason: authError?.message ?? "Auth user could not be created.",
        },
      };
    }

    const { error: profileError } = await supabaseAdmin.from("profiles").insert({
      id: authUser.user.id,
      full_name: input.full_name,
      email: input.email,
      phone: input.phone || null,
      batch: input.batch,
      role: "student",
    });

    if (profileError) {
      await supabaseAdmin.auth.admin.deleteUser(authUser.user.id);
      return {
        failed: {
          row: rowNumber,
          reason: profileError.message,
        },
      };
    }

    return {
      created: {
        id: authUser.user.id,
        name: input.full_name,
        email: input.email,
        password,
        batch: input.batch,
        row: rowNumber,
      },
    };
  });

  const settled = await Promise.allSettled(tasks);
  const success: CreatedStudent[] = [];
  const failed: FailedImport[] = [...parseFailures];

  settled.forEach((result, index) => {
    if (result.status === "rejected") {
      failed.push({ row: index + 2, reason: result.reason instanceof Error ? result.reason.message : "Unknown import error." });
      return;
    }

    if (result.value.created) success.push(result.value.created);
    if (result.value.failed) failed.push(result.value.failed);
  });

  return NextResponse.json({ success, failed });
}
