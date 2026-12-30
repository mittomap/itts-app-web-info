#!/usr/bin/env bash
# Lượt GitHub tự chạy (dong-bo-app.yml, video.yml) gộp main mới vào bản vừa dựng rồi mới đẩy. Trùng chỗ thì giữ bản vừa dựng.
# Một bên xóa file, bên kia sửa file đó (30/12/2026: thread bỏ ảnh Sổ tay đúng lúc lượt đồng bộ chụp lại ảnh ấy) thì git dừng dù có -X theirs: file đã xóa thì để xóa.
# Xung đột kiểu khác thì gỡ lượt gộp, báo lỗi như cũ.
main() {
  git fetch origin main || exit 1
  git rebase -X theirs origin/main && exit 0
  while [ -d "$(git rev-parse --git-path rebase-merge)" ]; do
    if git status --porcelain | grep -qE '^(UU|AA|AU|UA) '; then git rebase --abort; echo "Gộp main: có xung đột phải sửa tay"; exit 1; fi
    git status --porcelain -z | grep -zE '^(DU|UD|DD) ' | cut -z -c4- | xargs -0 -r git rm -q --cached --ignore-unmatch -- || { git rebase --abort; exit 1; }
    git clean -fdq -- assets/img assets/video
    if git diff --cached --quiet; then git rebase --skip; else GIT_EDITOR=true git rebase --continue; fi || [ -d "$(git rev-parse --git-path rebase-merge)" ] || exit 1
  done
  exit 0
}
main
