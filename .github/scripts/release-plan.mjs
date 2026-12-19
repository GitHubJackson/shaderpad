// 只输出发布计划，不修改 Git 或 npm。registry 请求失败时不能退回仓库中的旧版本。
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();
const { version, gitHead, versions } = JSON.parse(readFileSync(0, "utf8"));
const stable = /^\d+\.\d+\.\d+$/;
if (
  !stable.test(version) ||
  !Array.isArray(versions) ||
  !versions.includes(version)
)
  throw new Error("npm 版本信息不完整");

const head = git("rev-parse", "HEAD");
const tags = new Set(git("tag", "--list", "v*").split("\n"));
const tag = "v" + version;
const base = tags.has(tag) ? tag : gitHead;
if (!tags.has(tag) && !/^[a-f0-9]{40}$/.test(gitHead))
  throw new Error("找不到上次发布的标签或 npm gitHead");
git("merge-base", "--is-ancestor", base, head);

// npm 发布成功但 Git 推送失败时，重试仅补齐版本提交和标签。
if (head === gitHead || git("rev-parse", base + "^{commit}") === head) {
  console.log("publish=false");
  if (!tags.has(tag)) console.log("version=" + version);
} else {
  const commits = git(
    "log",
    base + "..HEAD",
    "--format=%B",
    "--",
    "packages/shader-playground",
    "package.json",
    "pnpm-lock.yaml",
    "pnpm-workspace.yaml",
    "tsconfig.base.json",
  );
  const bump =
    process.env.MANUAL_BUMP ||
    (/^\w+(?:\([^)]+\))?!:|^BREAKING[ -]CHANGE:/m.test(commits)
      ? "major"
      : /^feat(?:\([^)]+\))?:/m.test(commits)
        ? "minor"
        : "patch");
  const index = ["major", "minor", "patch"].indexOf(bump);
  if (index < 0) throw new Error("无效的版本增量");
  const next = version.split(".").map(Number);
  next[index]++;
  next.fill(0, index + 1);
  const target = next.join(".");
  if (versions.includes(target) || tags.has("v" + target))
    throw new Error(
      "目标版本已存在，请检查 npm dist-tags 与 Git 标签：" + target,
    );
  console.log("version=" + target);
  console.log("publish=true");
}
