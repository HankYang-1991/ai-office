#!/usr/bin/env python3
"""執行 `agy usage`（Antigravity CLI），把額度寫進 data/antigravity.json，內容有變才 commit + push。

用法：
  python3 scripts/publish_antigravity.py                 # 跑 agy usage → 寫檔 → 有變才 commit + push
  python3 scripts/publish_antigravity.py --dry-run       # 只印出，不寫檔
  python3 scripts/publish_antigravity.py --no-push       # 只寫檔，不 commit/push
  python3 scripts/publish_antigravity.py --from-file out.txt   # 不執行 agy，改讀已存的 `agy usage` 輸出（測試用）

`agy usage` 輸出為 tab 分隔的四欄：模型群組、額度種類、剩餘 %、重置時間（UTC，1970 表示尚未使用/無重置時間）。
- Gemini Models：五小時與每週兩層；Claude and GPT models：另一份獨立額度。
只保留百分比與重置時間，不含帳號、token 或其他輸出。agy 失敗或格式不符時不寫檔、exit 1（網站會自然標「資料過期」）。
資料沒變時，距上次 updated_at 超過 3 小時才會再推一次（心跳），避免網站誤標過期；其餘不 commit。
推送需要環境變數 AI_OFFICE_GITHUB_TOKEN；做法與 publish_subscriptions.py 相同。
"""
import argparse, datetime as dt, json, os, re, subprocess, sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from publish_subscriptions import git, parse_time, fmt_time, TZ, die  # noqa: E402

REPO = Path(__file__).resolve().parent.parent
OUT = REPO / "data" / "antigravity.json"
AGY = os.environ.get("AGY_BIN", "/home/box/.local/bin/agy")
HEARTBEAT_H = 3
GROUPS = {"gemini models": "gemini", "claude and gpt models": "claude_gpt"}
KINDS = {"five hour limit remaining": "five_hour", "weekly limit remaining": "weekly"}
LINE = re.compile(r"^(?P<g>.+?)\t(?P<k>.+?)\t(?P<pct>\d+(?:\.\d+)?)%(?:\t(?P<t>\S*))?\s*$")


def parse_usage(text):
    """回傳 {'gemini': {...}, 'claude_gpt': {...}}；缺 Gemini 兩層或格式不符時丟 ValueError。"""
    out = {"gemini": {}, "claude_gpt": {}}
    for raw in text.splitlines():
        m = LINE.match(raw.strip("\r\n"))
        if not m:
            continue
        g, k = GROUPS.get(m["g"].strip().lower()), KINDS.get(m["k"].strip().lower())
        if not g or not k:
            continue
        pct = float(m["pct"])
        if not 0 <= pct <= 100:
            raise ValueError(f"百分比超出範圍：{pct}")
        t = parse_time(m["t"])
        reset = None if (t is None or t.year <= 1971) else fmt_time(t)
        out[g][f"{k}_left_pct"] = int(pct) if pct == int(pct) else round(pct, 2)
        out[g][f"{k}_reset"] = reset
    for g in ("gemini", "claude_gpt"):
        for k in ("five_hour", "weekly"):
            if f"{k}_left_pct" not in out[g]:
                raise ValueError(f"agy usage 輸出缺少 {g} / {k}")
    return out


def run_agy():
    try:
        r = subprocess.run([AGY, "usage"], capture_output=True, text=True, timeout=90)
    except FileNotFoundError:
        die(f"找不到 agy：{AGY}")
    except subprocess.TimeoutExpired:
        die("agy usage 逾時")
    if r.returncode != 0:
        die(f"agy usage 失敗（exit {r.returncode}）")
    return r.stdout


def summary(d):
    g, c = d["gemini"], d["claude_gpt"]
    return (f"Gemini 5h {g['five_hour_left_pct']}% / weekly {g['weekly_left_pct']}% left; "
            f"Claude/GPT 5h {c['five_hour_left_pct']}% / weekly {c['weekly_left_pct']}% left")


def dumps(d):
    return json.dumps(d, ensure_ascii=False, indent=2) + "\n"


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--no-push", action="store_true")
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--from-file")
    a = ap.parse_args(argv)
    text = Path(a.from_file).read_text(encoding="utf-8") if a.from_file else run_agy()
    try:
        parsed = parse_usage(text)
    except ValueError as e:
        die(str(e))
    now = dt.datetime.now(TZ).replace(microsecond=0)
    data = {"updated_at": fmt_time(now), "plan": "Google AI Pro", **parsed}
    if a.dry_run:
        print(dumps(data), end="")
        return 0
    push = not a.no_push
    if push:
        if not os.environ.get("AI_OFFICE_GITHUB_TOKEN"):
            die("沒有設定 AI_OFFICE_GITHUB_TOKEN")
        git("pull", "--rebase", "--autostash", "--quiet", "origin", "main")
    old = None
    if OUT.exists():
        try:
            old = json.loads(OUT.read_text(encoding="utf-8"))
        except Exception:
            old = None
    if old:
        same = {k: v for k, v in old.items() if k != "updated_at"} == {k: v for k, v in data.items() if k != "updated_at"}
        ot = parse_time(old.get("updated_at"))
        if same and ot and (now - ot) < dt.timedelta(hours=HEARTBEAT_H):
            print(f"沒有變化：{summary(data)}，未 commit")
            return 0
    OUT.write_text(dumps(data), encoding="utf-8")
    if not push:
        print(f"已寫入 {OUT}（未 push）：{summary(data)}")
        return 0
    git("add", "data/antigravity.json")
    if git("diff", "--cached", "--quiet", "--", "data/antigravity.json", check=False).returncode == 0:
        print("沒有變化，未 commit")
        return 0
    git("commit", "--quiet", "-m", f"Update antigravity: {summary(data)}", "--", "data/antigravity.json")
    git("push", "--quiet", "origin", "HEAD:main")
    sha = git("rev-parse", "--short", "HEAD").stdout.strip()
    print(f"已更新並推送 {sha}：{summary(data)}，更新於 {data['updated_at']}")
    return 0


if __name__ == "__main__":
    sys.exit(main() or 0)
