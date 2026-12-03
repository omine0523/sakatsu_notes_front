#!/usr/bin/env bash
# Claude Code の SessionStart フック。
# セッション開始時に GitHub から fetch し、develop を「安全に更新できる場合だけ」自動で最新にする。
#
#   - 更新は fast-forward(単純に前に進めるだけ)に限る。マージコミットは作らない
#   - 作業中のファイルは変更しない
#   - 安全に更新できない場合は何も変えず、Claude に「ユーザーに確認すること」と伝える
#
# 結果は JSON で返す(systemMessage: ユーザーに表示 / additionalContext: Claude に渡す)。

set -u
BASE=develop
REMOTE=origin

cd "${CLAUDE_PROJECT_DIR:-.}" 2>/dev/null || exit 0
git rev-parse --git-dir >/dev/null 2>&1 || exit 0

# 結果を出力して終了する。$1: ok(自動で処理済み) / ask(ユーザーに確認が必要)  $2: メッセージ
finish() {
  local ctx
  if [ "$1" = ask ]; then
    ctx="[develop 自動更新] 安全に更新できなかったため、何も変更していません: $2 作業を始める前に、この状況をユーザーに伝え、どうするか確認すること。"
  else
    ctx="[develop 自動更新] $2"
  fi
  jq -n --arg sys "develop 自動更新: $2" --arg ctx "$ctx" \
    '{systemMessage: $sys, hookSpecificOutput: {hookEventName: "SessionStart", additionalContext: $ctx}}'
  exit 0
}

if ! ERR="$(git fetch --quiet "$REMOTE" 2>&1)"; then
  finish ask "GitHub からの fetch に失敗しました(${ERR%%$'\n'*})。"
fi

git show-ref --verify --quiet "refs/remotes/$REMOTE/$BASE" \
  || finish ask "$REMOTE/$BASE が GitHub にありません。"

# ローカルに develop がなければ、origin/develop から作るだけ(安全)
if ! git show-ref --verify --quiet "refs/heads/$BASE"; then
  git branch --track "$BASE" "$REMOTE/$BASE" >/dev/null 2>&1 \
    && finish ok "ローカルに $BASE がなかったため、$REMOTE/$BASE から作成しました。" \
    || finish ask "ローカルの $BASE の作成に失敗しました。"
fi

LOCAL="$(git rev-parse "refs/heads/$BASE")"
UPSTREAM="$(git rev-parse "refs/remotes/$REMOTE/$BASE")"

[ "$LOCAL" = "$UPSTREAM" ] && finish ok "$BASE は最新です。"

# fast-forward できない(ローカルにだけあるコミットがある)場合は触らない
if ! git merge-base --is-ancestor "$LOCAL" "$UPSTREAM"; then
  AHEAD="$(git rev-list --count "$UPSTREAM..$LOCAL")"
  finish ask "ローカルの $BASE に GitHub にないコミットが ${AHEAD} 件あり、fast-forward できません($BASE への直接コミットや履歴の分岐の可能性)。"
fi

BEHIND="$(git rev-list --count "$LOCAL..$UPSTREAM")"
CURRENT="$(git symbolic-ref --quiet --short HEAD 2>/dev/null || true)"

if [ "$CURRENT" = "$BASE" ]; then
  # develop にいる場合: 追跡中ファイルに未コミットの変更があれば触らない
  if [ -n "$(git status --porcelain --untracked-files=no 2>/dev/null)" ]; then
    finish ask "$BASE に未コミットの変更があり、$REMOTE/$BASE より ${BEHIND} コミット遅れています。"
  fi
  ERR="$(git merge --ff-only --quiet "$REMOTE/$BASE" 2>&1)" \
    || finish ask "$BASE の更新に失敗しました(${ERR%%$'\n'*})。"
else
  # 別のブランチにいる場合: 作業ツリーには触れず、develop の参照だけを進める
  # (第3引数で「今の値が LOCAL のときだけ更新」を保証する)
  ERR="$(git update-ref "refs/heads/$BASE" "$UPSTREAM" "$LOCAL" 2>&1)" \
    || finish ask "$BASE の更新に失敗しました(${ERR%%$'\n'*})。"
fi

finish ok "$BASE を ${BEHIND} コミット進めて $REMOTE/$BASE と同じ状態にしました(現在のブランチ: ${CURRENT:-detached HEAD})。"
