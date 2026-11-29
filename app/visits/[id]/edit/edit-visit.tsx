"use client";

import { Card, ErrorMessage, Loading, PageHeader } from "@/components/ui";
import { VisitForm } from "@/components/visit-form";
import type { Sauna, Visit } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { useApi } from "@/lib/use-api";
import { useIdParam } from "@/lib/use-id-param";

export function EditVisit() {
  const id = useIdParam();
  const visit = useApi<Visit>(`/api/visits/${id}`);
  const saunas = useApi<Sauna[]>("/api/saunas");

  const error = visit.error ?? saunas.error;
  if (error) return <ErrorMessage error={error} onRetry={() => { visit.reload(); saunas.reload(); }} />;
  if (!visit.data || !saunas.data) return <Loading />;

  return (
    <>
      <PageHeader title="記録を編集" description={`${visit.data.saunaName} ・ ${formatDate(visit.data.visitedOn)}`} />
      <Card>
        <VisitForm saunas={saunas.data} visit={visit.data} />
      </Card>
    </>
  );
}
