"use client";

// 施設の登録・編集フォーム。POST /api/saunas と PUT /api/saunas/{id} で共通です。

import { useRouter } from "next/navigation";
import { api, type Sauna, type SaunaInput } from "@/lib/api";
import { str, useFormSubmit } from "@/lib/form";
import { PREFECTURES } from "@/lib/format";
import { buttonStyles, Field, FormError, inputStyles } from "./ui";

export function SaunaForm({ sauna }: { sauna?: Sauna }) {
  const router = useRouter();
  const { submitting, error, fieldErrors, handleSubmit } = useFormSubmit(async (fd) => {
    const input: SaunaInput = {
      name: str(fd, "name") ?? "",
      prefecture: str(fd, "prefecture"),
      area: str(fd, "area"),
      url: str(fd, "url"),
      memo: str(fd, "memo"),
    };
    const saved = sauna ? await api.updateSauna(sauna.id, input) : await api.createSauna(input);
    router.push(`/saunas/${saved.id}`);
  });

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      <FormError error={error} />

      <Field label="施設名" required error={fieldErrors.name}>
        <input name="name" defaultValue={sauna?.name} maxLength={100} className={inputStyles} />
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="都道府県" error={fieldErrors.prefecture}>
          <select name="prefecture" defaultValue={sauna?.prefecture ?? ""} className={inputStyles}>
            <option value="">未選択</option>
            {PREFECTURES.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
        </Field>
        <Field label="エリア" hint="例: 渋谷、錦糸町" error={fieldErrors.area}>
          <input name="area" defaultValue={sauna?.area ?? ""} maxLength={100} className={inputStyles} />
        </Field>
      </div>

      <Field label="URL" error={fieldErrors.url}>
        <input
          name="url"
          type="url"
          defaultValue={sauna?.url ?? ""}
          placeholder="https://"
          className={inputStyles}
        />
      </Field>

      <Field label="メモ" error={fieldErrors.memo}>
        <textarea
          name="memo"
          rows={4}
          defaultValue={sauna?.memo ?? ""}
          maxLength={2000}
          className={inputStyles}
        />
      </Field>

      <div className="flex gap-2">
        <button type="submit" disabled={submitting} className={buttonStyles.primary}>
          {submitting ? "保存中…" : sauna ? "更新する" : "登録する"}
        </button>
        <button type="button" onClick={() => router.back()} className={buttonStyles.secondary}>
          キャンセル
        </button>
      </div>
    </form>
  );
}
