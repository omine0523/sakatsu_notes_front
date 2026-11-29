"use client";

// 行きたいリストの追加・編集フォーム。POST /api/wishlist と PUT /api/wishlist/{id} で共通です。

import { api, type Sauna, type WishlistInput, type WishlistItem } from "@/lib/api";
import { num, str, useFormSubmit } from "@/lib/form";
import { PRIORITY_LABEL, WISHLIST_STATUS_LABEL, WISHLIST_STATUSES } from "@/lib/format";
import { buttonStyles, Field, FormError, inputStyles, ScalePicker } from "./ui";

export function WishlistForm({
  saunas,
  item,
  onSaved,
  onCancel,
}: {
  /** 追加時に選べる施設(編集時は不要) */
  saunas?: Sauna[];
  item?: WishlistItem;
  onSaved: () => void;
  onCancel?: () => void;
}) {
  const { submitting, error, fieldErrors, handleSubmit } = useFormSubmit(async (fd) => {
    const input = {
      saunaId: item ? item.saunaId : num(fd, "saunaId"),
      status: str(fd, "status"),
      priority: num(fd, "priority"),
      plannedOn: str(fd, "plannedOn"),
      reason: str(fd, "reason"),
    } as WishlistInput;
    if (item) await api.updateWishlist(item.id, input);
    else await api.createWishlist(input);
    onSaved();
  });

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <FormError error={error} />

      <div className="grid gap-4 sm:grid-cols-2">
        {!item && (
          <Field label="サウナ施設" required error={fieldErrors.saunaId}>
            <select name="saunaId" defaultValue="" className={inputStyles}>
              <option value="">選択してください</option>
              {saunas?.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </Field>
        )}
        <Field label="ステータス" required error={fieldErrors.status}>
          <select name="status" defaultValue={item?.status ?? "WANT"} className={inputStyles}>
            {WISHLIST_STATUSES.map((s) => (
              <option key={s} value={s}>
                {WISHLIST_STATUS_LABEL[s]}
              </option>
            ))}
          </select>
        </Field>
        <Field label="予定日" error={fieldErrors.plannedOn}>
          <input
            name="plannedOn"
            type="date"
            defaultValue={item?.plannedOn ?? ""}
            className={inputStyles}
          />
        </Field>
      </div>

      <Field label="優先度" required group error={fieldErrors.priority}>
        <ScalePicker name="priority" max={3} defaultValue={item?.priority ?? 2} labels={PRIORITY_LABEL} />
      </Field>

      <Field label="行きたい理由・メモ" error={fieldErrors.reason}>
        <textarea
          name="reason"
          rows={2}
          maxLength={2000}
          defaultValue={item?.reason ?? ""}
          className={inputStyles}
        />
      </Field>

      <div className="flex gap-2">
        <button type="submit" disabled={submitting} className={buttonStyles.primary}>
          {submitting ? "保存中…" : item ? "更新する" : "追加する"}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className={buttonStyles.secondary}>
            キャンセル
          </button>
        )}
      </div>
    </form>
  );
}
