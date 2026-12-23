#!/usr/bin/env python3
"""Claude Code status line (2 linhas). Barra original de Matheus Edson.

Linha 1: relogios BR/PT | sessao | cwd | git | PR | worktree | linhas +/-
Linha 2: modelo/effort | barra de contexto e compactacoes | custo/duracao | rate limits 5h/7d

Notas:
  - O parse e feito em Python para nao depender do jq.
  - No Windows sem o pacote `tzdata`, ZoneInfo("Europe/Lisbon") falharia.
    O offset de Portugal e calculado pela regra da UE (WET/WEST) na mao.
Campos do payload: https://code.claude.com/docs/en/statusline
"""

import calendar
import json
import os
import subprocess
import sys
import time

SEP = chr(92)  # backslash, sem literal no fonte

# No Windows o stdout sai em cp1252 e estoura em "│ █ ⎇ ↑ ·" (UnicodeEncodeError).
try:
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
except Exception:
    pass

# ---------------------------------------------------------------- cores


def c(text, code):
    return "\033[" + code + "m" + str(text) + "\033[0m"


DIM = "2"
GREY = "38;5;245"
WHITE = "37"
CYAN = "36"
GREEN = "32"
YELLOW = "33"
RED = "31"
BLUE = "38;5;75"
ORANGE = "38;5;208"
MAGENTA = "38;5;176"

DIVIDER = c(" │ ", DIM)


# ------------------------------------------------------- relogios BR/PT
def portugal_offset(now_utc):
    """UE: DST do ultimo domingo de marco 01:00 UTC ao ultimo de outubro 01:00 UTC."""
    year = time.gmtime(now_utc).tm_year

    def last_sunday(month):
        day = calendar.monthrange(year, month)[1]
        while calendar.weekday(year, month, day) != 6:  # 6 = domingo
            day -= 1
        return day

    def epoch_utc(month, day, hour):
        return calendar.timegm((year, month, day, hour, 0, 0, 0, 1, 0))

    start = epoch_utc(3, last_sunday(3), 1)
    end = epoch_utc(10, last_sunday(10), 1)
    return 3600 if start <= now_utc < end else 0


def clocks():
    now = time.time()
    local = time.strftime("%H:%M", time.localtime(now))
    pt = time.strftime("%H:%M", time.gmtime(now + portugal_offset(now)))
    return c(local, GREY) + c(" BR", DIM) + c(" · ", DIM) + c(pt, ORANGE) + c(" PT", DIM)


# ------------------------------------------------------------------ git
def git(args, cwd):
    try:
        r = subprocess.run(
            ["git", "-C", cwd] + args,
            capture_output=True,
            text=True,
            timeout=3,
        )
        return r.stdout.strip() if r.returncode == 0 else ""
    except Exception:
        return ""


def git_segment(cwd, session_id):
    """Branch + arquivos alterados + ahead/behind. Cache de 5s por sessao
    (a doc avisa que `git status` fica lento em repo grande)."""
    if not cwd or not os.path.isdir(cwd):
        return ""

    cache = os.path.join(
        os.environ.get("TEMP") or "/tmp", "cc-statusline-" + (session_id or "x")[:16] + ".cache"
    )
    try:
        if time.time() - os.path.getmtime(cache) < 5:
            with open(cache, "r", encoding="utf-8") as fh:
                return fh.read()
    except Exception:
        pass

    branch = git(["rev-parse", "--abbrev-ref", "HEAD"], cwd)
    if not branch:
        return ""

    out = c("⎇ " + branch, MAGENTA)

    porcelain = git(["status", "--porcelain"], cwd)
    n = len([l for l in porcelain.splitlines() if l.strip()])
    if n:
        out += c(" *" + str(n), YELLOW)

    counts = git(["rev-list", "--left-right", "--count", "@{upstream}...HEAD"], cwd)
    if counts:
        parts = counts.split()
        if len(parts) == 2:
            behind, ahead = parts
            if ahead != "0":
                out += c(" ↑" + ahead, GREEN)
            if behind != "0":
                out += c(" ↓" + behind, RED)

    try:
        with open(cache, "w", encoding="utf-8") as fh:
            fh.write(out)
    except Exception:
        pass
    return out


# ------------------------------------------------------------ formatacao
def short_path(cwd):
    if not cwd:
        return ""
    disp = cwd.replace(SEP, "/")
    home = (os.environ.get("USERPROFILE") or os.environ.get("HOME") or "").replace(SEP, "/")
    if home and disp.lower().startswith(home.lower()):
        disp = "~" + disp[len(home):]
    segs = [s for s in disp.split("/") if s]
    return ".../" + "/".join(segs[-2:]) if len(segs) > 2 else disp


def human_tokens(n):
    if n >= 1_000_000:
        v = n / 1_000_000
        return ("%.0fM" % v) if v == int(v) else ("%.1fM" % v)
    if n >= 1000:
        return "%dk" % (n // 1000)
    return str(n)


def human_ms(ms):
    s = int(ms // 1000)
    if s < 60:
        return "%ds" % s
    if s < 3600:
        return "%dm" % (s // 60)
    return "%dh%02d" % (s // 3600, (s % 3600) // 60)


def until(epoch):
    s = int(epoch - time.time())
    if s <= 0:
        return "agora"
    if s < 3600:
        return "%dm" % (s // 60)
    return "%dh%02d" % (s // 3600, (s % 3600) // 60)


def pct_color(p):
    return GREEN if p < 50 else (YELLOW if p < 80 else RED)


def bar(p, width=10):
    filled = max(0, min(width, int(round(p / 100.0 * width))))
    return c("█" * filled, pct_color(p)) + c("░" * (width - filled), DIM)


# --------------------------------------------------------- compactacoes
def compactions(transcript, session_id):
    """Conta os compact_boundary do transcript. Guarda onde parou: o arquivo passa de 50 MB."""
    cache = os.path.join(
        os.environ.get("TEMP") or "/tmp", "cc-compact-" + (session_id or "x")[:16] + ".cache"
    )
    pos = n = 0
    try:
        with open(cache, "r", encoding="utf-8") as fh:
            pos, n = map(int, fh.read().split())
    except Exception:
        pass
    try:
        if os.path.getsize(transcript) < pos:  # arquivo encolheu: reconta
            pos = n = 0
        with open(transcript, "rb") as fh:
            fh.seek(pos)
            new = fh.read()
        new = new[: new.rfind(b"\n") + 1]  # linha ainda sendo gravada fica para a proxima
        n += new.count(b'"subtype":"compact_boundary"')
        if new:
            with open(cache, "w", encoding="utf-8") as fh:
                fh.write("%d %d" % (pos + len(new), n))
    except Exception:
        pass
    return n


# ------------------------------------------------------------------ main
def main():
    try:
        # Le bytes crus: sys.stdin no Windows decodifica em cp1252 e transforma
        # "Horários" em "HorÃ¡rios" (mojibake) antes do json chegar aqui.
        d = json.loads(sys.stdin.buffer.read().decode("utf-8", errors="replace"))
    except Exception:
        d = {}

    cwd = (d.get("cwd") or (d.get("workspace") or {}).get("current_dir") or "").replace(SEP, "/")
    ws = d.get("workspace") or {}
    session_id = d.get("session_id") or ""

    # ---------------- linha 1
    l1 = [clocks()]

    name = d.get("session_name")
    if name:
        trimmed = name[:22].rstrip(" ·-|,:")  # nao deixar separador orfao no corte
        if trimmed:
            l1.append(c(trimmed, CYAN))

    sp = short_path(cwd)
    if sp:
        l1.append(c(sp, BLUE))

    g = git_segment(cwd, session_id)
    if g:
        l1.append(g)

    pr = d.get("pr") or {}
    if pr.get("number"):
        kind = "MR" if pr.get("kind") == "mr" else "PR"
        state = pr.get("review_state") or ""
        icon = {"approved": "✓", "changes_requested": "✗", "draft": "○"}.get(state, "●")
        col = {"approved": GREEN, "changes_requested": RED, "draft": DIM}.get(state, YELLOW)
        l1.append(c("%s#%s %s" % (kind, pr["number"], icon), col))

    wt = (d.get("worktree") or {}).get("name") or ws.get("git_worktree")
    if wt:
        l1.append(c("⎇wt:" + str(wt)[:18], ORANGE))

    cost = d.get("cost") or {}
    added = cost.get("total_lines_added") or 0
    removed = cost.get("total_lines_removed") or 0
    if added or removed:
        l1.append(c("+" + str(added), GREEN) + c("/-" + str(removed), RED))

    # ---------------- linha 2
    l2 = []

    model = (d.get("model") or {}).get("display_name") or ""
    mparts = []
    if model:
        mparts.append(c(model, WHITE))
    eff = (d.get("effort") or {}).get("level")
    if eff:
        mparts.append(c(eff, DIM))
    if d.get("fast_mode"):
        mparts.append(c("⚡fast", YELLOW))
    if mparts:
        l2.append(c(" · ", DIM).join(mparts))

    cw = d.get("context_window") or {}
    used = cw.get("used_percentage")
    n = compactions(d.get("transcript_path") or "", session_id)
    compact = c("%d %s" % (n, "compactação" if n == 1 else "compactações"), DIM)
    if used is not None:
        size = cw.get("context_window_size") or 200000
        l2.append(
            bar(float(used))
            + c(" %d%%" % round(float(used)), pct_color(float(used)))
            + c(" de " + human_tokens(size), DIM)
            + c(" · ", DIM)
            + compact
        )
    else:
        l2.append(compact)

    usd = cost.get("total_cost_usd")
    if usd is not None:
        seg = c("$%.2f" % usd, GREEN if usd < 1 else (YELLOW if usd < 5 else RED))
        dur = cost.get("total_duration_ms")
        if dur:
            seg += c(" · " + human_ms(dur), DIM)
        l2.append(seg)

    # rate limits: so aparecem para assinante Claude.ai (Pro/Max)
    rl = d.get("rate_limits") or {}
    rl_parts = []
    for key, label in (("five_hour", "5h"), ("seven_day", "7d")):
        w = rl.get(key) or {}
        p = w.get("used_percentage")
        if p is None:
            continue
        txt = c("%s %d%%" % (label, round(float(p))), pct_color(float(p)))
        if w.get("resets_at"):
            txt += c("(" + until(w["resets_at"]) + ")", DIM)
        rl_parts.append(txt)
    if rl_parts:
        l2.append(c(" · ", DIM).join(rl_parts))

    ag = (d.get("agent") or {}).get("name")
    if ag:
        l2.append(c("\U0001f9ea" + ag[:16], CYAN))

    style = (d.get("output_style") or {}).get("name")
    if style and style != "default":
        l2.append(c(style, DIM))

    vim = (d.get("vim") or {}).get("mode")
    if vim:
        l2.append(c(vim, YELLOW))

    for line in (l1, l2):
        if line:
            print(DIVIDER.join(line))


if __name__ == "__main__":
    main()
