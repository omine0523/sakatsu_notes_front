"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Card, Empty, ErrorMessage, Loading, PageHeader } from "@/components/ui";
import { VisitForm } from "@/components/visit-form";
import type { Sauna } from "@/lib/api";
import { useApi } from "@/lib/use-api";

export function NewVisit() {
  const searchParams = useSearchParams();
  const saunaId = Number(searchParams.get("saunaId")) || undefined;
  const { data: saunas, error, reload } = useApi<Sauna[]>("/api/saunas");

  if (error) return <ErrorMessage error={error} onRetry={reload} />;
  if (!saunas) return <Loading />;

  return (
    <>
      <PageHeader title="サ活を記録" description="記録すると、その施設の行きたいリストは「行った」になります" />
      {saunas.length === 0 ? (
        <Empty>
          先に
          <Link href="/saunas/new" className="underline">
            施設を登録
          </Link>
          してください。
        </Empty>
      ) : (
        <Card>
          <VisitForm saunas={saunas} defaultSaunaId={saunaId} />
        </Card>
      )}
    </>
  );
}
