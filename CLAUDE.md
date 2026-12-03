# CLAUDE.md

Next.js のバージョン固有の注意は `AGENTS.md` を参照すること(コードを書く前に `node_modules/next/dist/docs/` の該当ガイドを読む)。

## ブランチ運用

```
main ← develop ← feature/<内容>
```

- `main`: ある程度実装がまとまった時点でのみ更新する。`develop` → `main` の PR でのみ更新する。
- `develop`: 開発の統合先。`feature/*` → `develop` の PR でのみ更新する。
- `feature/<内容>`: 修正・機能追加ごとに `develop` から作成する(例: `feature/add-sauna-search`, `feature/fix-visit-form-validation`)。

## Claude の作業手順

1. 作業を始める前に `develop` を最新にし、`develop` から `feature/<内容>` を作成する。
   - セッション開始時に SessionStart フック(`.claude/hooks/session-start-pull.sh`)が fetch し、安全に更新できる場合は `develop` を自動で fast-forward する。
   - フックから「安全に更新できなかった」と伝えられた場合は、作業を始める前にその内容をユーザーに伝え、どうするか確認する。
2. 実装が完了し差分ができたら、`npm run lint` と `npm run build` が通ることを確認する。
3. `feature/<内容>` で commit し、リモートへ push する(確認不要)。
4. push 後、`develop` 向けの PR を作成する(確認不要)。PR の説明には変更内容・理由・確認方法を書く。
5. PR のマージは行わない。マージはユーザーが PR の内容を確認したうえで行う。

## 禁止事項

- `main` と `develop` へ直接 commit・push しない。
- force push をしない。
- `develop` → `main` の PR は、ユーザーに頼まれたときだけ作成する。
- `git add -A` / `git add .` は使わず、変更したファイルを個別に指定して add する(サンドボックスで読めない `.env.example` が削除扱いで表示されるため、誤って削除をコミットしないように)。
