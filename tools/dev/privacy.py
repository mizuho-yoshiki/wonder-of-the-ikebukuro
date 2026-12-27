"""Defence in depth for local summaries and review briefs. Always inspect manually."""

import re
from unicodedata import normalize

from common import OPAQUE

# Keep old opinions out of a blind review even across a line break or in reverse order.
WHO = r"(?:Claude(?: Code)?|Codex|レビュアー|reviewer|前回のレビュー|他者)"
WHAT = r"(?:判定|指摘|結論|評価|却下|承認|結果|問題なし|合格|不合格|見送り|found|suggest|approv|reject|no (?:issues?|findings?|concerns?)|looks good|pass(?:ed)?\b)"
VERDICT = re.compile(rf"(?:{WHO}.{{0,48}}{WHAT}|{WHAT}.{{0,48}}{WHO})", re.I)
URL = re.compile(r"""(?:[a-z][a-z0-9+.-]*://|www\.|(?<!:)//[\w.-]+\.)[^\s)"'<>]+""", re.I)
PRIVATE = re.compile(
    r"(?i)(?:-----BEGIN .{0,30}PRIVATE KEY|(?:gh[pousr]_|github_pat_|sk-|AKIA|eyJ|xox[bpars]-)[\w.-]{14,}"
    r"|--(?:[\w-]*-)?(?:token|password|passwd|secret|cookie|api[-_]key|authorization)(?:\s+|=)\S+"
    r"|\bbearer\s+[^\s,;]+|[\w.+-]{1,80}@[\w.-]+\.[a-z]{2,}"
    r"|(?:token|password|passwd|cookie|secret|api[_-]?key|authorization)[\s\"']*[:=]\s*[\"']?(?:(?:bearer|basic)\s+)?[^\s\"',;]+"
    r"|(?<!\d)(?:\+81[- ]?|0)\d{1,4}[- (]\d{1,4}[- )]\d{3,4}(?!\d)"
    r"|(?<!\d)(?:0[789]0\d{8}|\+81[789]0\d{8})(?!\d)"
    r"|[/\\](?:home|Users)[/\\][^/\\\s]+[/\\])"
)


def protected(text):
    return PRIVATE.search(normalize("NFKC", text)) is not None


MASKED = "〈機密・個人情報の可能性がある行を省略〉"
SENSITIVE_FIELD = re.compile(r"(?i)(?:token|password|passwd|cookie|secret|api[_-]?key|authorization)$")


def json_fields(obj):
    # Mask at parse time. A later --path selection might no longer show the key.
    return {k: MASKED if SENSITIVE_FIELD.search(normalize("NFKC", k)) else v for k, v in obj.items()}


def clean_log_lines(lines):
    """Keep source line numbers even for credentials split across log lines."""
    text = normalize("NFKC", "\n".join(lines))
    hidden = set()
    pos = line_no = 0
    for m in PRIVATE.finditer(text):
        first = line_no + text.count("\n", pos, m.start())
        line_no = first + m[0].count("\n")
        pos = m.end()
        hidden.update(range(first, line_no + 1))
    block = False
    for i, line in enumerate(lines):
        if "-----BEGIN" in line and "PRIVATE KEY" in line:
            block = True
        yield MASKED if block or i in hidden else clean_line(line)
        if "-----END" in line and "PRIVATE KEY" in line:
            block = False


def clean_line(line):
    line = URL.sub("<url>", line)
    if protected(line):
        # Do not print the remainder of a header (e.g. multiple cookies).
        return MASKED
    return OPAQUE.sub("〈長いデータを省略〉", line)


def scrub(text):
    text = URL.sub("<URL省略>", text)
    plain = " ".join(normalize("NFKC", text).split())
    if OPAQUE.search(text) or protected(text) or VERDICT.search(plain) or "\0" in text:
        raise ValueError("要確認の記述・他者判定・長いデータを検出。対象を絞ってください")
    return text
