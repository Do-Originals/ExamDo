import { Suspense } from "react";
import { Skeleton } from "@/components/ui/Skeleton";
import { LoginForm } from "./LoginForm";

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <main className="grid min-h-screen place-items-center px-6">
          <Skeleton className="h-96 w-full max-w-md rounded-2xl" />
        </main>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
