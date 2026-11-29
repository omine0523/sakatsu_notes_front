"use client";

// 訪問記録の登録・編集フォーム。POST /api/visits と PUT /api/visits/{id} で共通です。

import { useRouter } from "next/navigation";
import { api, type Sauna, type Visit, type VisitInput } from "@/lib/api";
import { num, str, useFormSubmit } from "@/lib/form";
import { CROWD_LABEL, RATING_ITEMS, todayString } from "@/lib/format";
import { buttonStyles, Field, FormError, inputStyles, ScalePicker } from "./ui";

export function VisitForm({
  saunas,
  visit,
  defaultSaunaId,
}: {
  saunas: Sauna[];
  visit?: Visit;
  defaultSaunaId?: number;
}) {
  const router = useRouter();
  const today = todayString();

  const { submitting, error, fieldErrors, handleSubmit } = useFormSubmit(async (fd) => {
    // 必須項目が空のときは null を送り、バックエンドの入力チェックのメッセージを表示します
    const input = {
      saunaId: num(fd, "saunaId"),
      visitedOn: str(fd, "visitedOn"),
      saunaTemp: num(fd, "saunaTemp"),
      waterTemp: num(fd, "waterTemp"),
      setCount: num(fd, "setCount"),
      ratingSauna: num(fd, "ratingSauna"),
      ratingWater: num(fd, "ratingWater"),
      ratingRest: num(fd, "ratingRest"),
      ratingFacility: num(fd, "ratingFacility"),
      ratingTotonoi: num(fd, "ratingTotonoi"),
      crowdLevel: num(fd, "crowdLevel"),
      overall: num(fd, "overall"),
      comment: str(fd, "comment"),
    } as VisitInput;
    const saved = visit ? await api.updateVisit(visit.id, input) : await api.createVisit(input);
    router.push(`/visits/${saved.id}`);
  });

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      <FormError error={error} />

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="サウナ施設" required error={fieldErrors.saunaId}>
          <select
            name="saunaId"
            defaultValue={visit?.saunaId ?? defaultSaunaId ?? ""}
            className={inputStyles}
          >
            <option value="">選択してください</option>
            {saunas.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="訪問日" required error={fieldErrors.visitedOn}>
          <input
            name="visitedOn"
            type="date"
            max={today}
            defaultValue={visit?.visitedOn ?? today}
            className={inputStyles}
          />
        </Field>
      </div>

      <div className="grid gap-5 sm:grid-cols-3">
        <Field label="サウナ室の温度(℃)" error={fieldErrors.saunaTemp}>
          <input
            name="saunaTemp"
            type="number"
            min={30}
            max={150}
            defaultValue={visit?.saunaTemp ?? ""}
            className={inputStyles}
          />
        </Field>
        <Field label="水風呂の温度(℃)" error={fieldErrors.waterTemp}>
          <input
            name="waterTemp"
            type="number"
            min={0}
            max={40}
            defaultValue={visit?.waterTemp ?? ""}
            className={inputStyles}
          />
        </Field>
        <Field label="セット数" error={fieldErrors.setCount}>
          <input
            name="setCount"
            type="number"
            min={1}
            max={20}
            defaultValue={visit?.setCount ?? ""}
            className={inputStyles}
          />
        </Field>
      </div>

      <div className="space-y-4 rounded-xl bg-stone-50 p-4">
        <p className="text-sm font-semibold text-stone-700">評価(1〜5)</p>
        {RATING_ITEMS.map(({ key, label }) => (
          <Field key={key} label={label} required group error={fieldErrors[key]}>
            <ScalePicker name={key} defaultValue={visit?.[key]} />
          </Field>
        ))}
      </div>

      <Field label="混雑度" group error={fieldErrors.crowdLevel}>
        <ScalePicker name="crowdLevel" defaultValue={visit?.crowdLevel} labels={CROWD_LABEL} allowEmpty />
      </Field>

      <Field label="総合評価" required group error={fieldErrors.overall}>
        <ScalePicker
          name="overall"
          defaultValue={visit?.overall}
          labels={{ 1: "★1", 2: "★2", 3: "★3", 4: "★4", 5: "★5" }}
        />
      </Field>

      <Field label="感想" error={fieldErrors.comment}>
        <textarea
          name="comment"
          rows={5}
          maxLength={5000}
          defaultValue={visit?.comment ?? ""}
          placeholder="外気浴が最高だった…"
          className={inputStyles}
        />
      </Field>

      <div className="flex gap-2">
        <button type="submit" disabled={submitting} className={buttonStyles.primary}>
          {submitting ? "保存中…" : visit ? "更新する" : "記録する"}
        </button>
        <button type="button" onClick={() => router.back()} className={buttonStyles.secondary}>
          キャンセル
        </button>
      </div>
    </form>
  );
}
