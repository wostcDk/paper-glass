---
title: "Git 常用但容易忘的命令"
description: "改提交信息、找回丢失的提交、清理分支。"
date: 2026-05-18
type: note
category: tech
tags: ["Git", "工具"]
reading: 2
draft: false
---

有些 Git 命令不常用，真要用的时候每次都得查。趁这次整理成一份自己的备忘单，以后直接翻这里。命令不用背，知道遇到什么事该找谁就够了。

## 改提交信息

改最近一次提交用 `git commit --amend`；如果已经推送过，改完需要 `git push --force-with-lease`，它比 `--force` 安全一点，至少在覆盖远端之前会确认一次。如果只是补一个文件、不改提交说明，用 `git commit --amend --no-edit`。多人分支上尽量少改历史，确有必要时先和同伴说一声。

## 找回提交与清理分支

误操作之后，`git reflog` 会列出 HEAD 的移动记录，找到之前的提交，再 `git reset --hard <hash>` 或者 `git cherry-pick` 回来。哪怕分支被删了，只要 reflog 里还有记录，通常都还有救。清理分支时，先用 `git branch --merged` 看看哪些已经合并，删本地用 `git branch -d`，删远端用 `git push origin --delete <branch>`。

```bash
git reflog                    # 找回丢失的提交
git branch --merged           # 查看已合并的分支
git commit --amend --no-edit  # 只补文件，不改提交信息
```

最后，`git status` 和 `git log --oneline -5` 永远值得先敲一遍。很多“奇怪的问题”，不过是站错了分支。这些命令平时用得不多，但关键时刻能省下不少返工。
