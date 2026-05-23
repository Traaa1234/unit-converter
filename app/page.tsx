import { Suspense } from "react";
import { ConverterApp } from "@/components/ConverterApp";

export const dynamic = "force-dynamic";

export default function Page() {
  return (
    <Suspense fallback={<div className="container py-12 text-muted-foreground">Loading…</div>}>
      <ConverterApp />
    </Suspense>
  );
}
