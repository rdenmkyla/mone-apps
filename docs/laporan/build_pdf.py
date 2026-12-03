import os, re, subprocess, sys
import markdown

BASE = r"C:\laragon\www\mone_project3\mone-apps\docs\laporan"
MD = os.path.join(BASE, "LAPORAN-MONE.md")
HTML = os.path.join(BASE, "LAPORAN-MONE.html")
PDF = os.path.join(BASE, "LAPORAN-MONE.pdf")

text = open(MD, encoding="utf-8").read()

# --- Figure markers: {{FIG|n|path|caption|instruction}} ---
FIG_RE = re.compile(r"\{\{FIG\|(\d+)\|([^|]+)\|([^|]+)\|([^}]+)\}\}")
missing = []

def figure(m):
    num, rel, caption, instruction = m.group(1), m.group(2).strip(), m.group(3).strip(), m.group(4).strip()
    path = os.path.join(BASE, rel.replace("/", os.sep))
    if os.path.exists(path):
        return (
            f'<figure class="fig">'
            f'<img src="{rel}" alt="Figure {num}">'
            f'<figcaption>{caption}</figcaption>'
            f'</figure>'
        )
    missing.append(f"Figure {num}: {rel}")
    return (
        f'<div class="figure-placeholder">'
        f'<div class="ph-label">FIGURE {num}</div>'
        f'<div class="ph-title">Screenshot to be inserted</div>'
        f'<div class="ph-inst">{instruction}</div>'
        f'</div>'
        f'<p class="fig-caption">{caption}</p>'
    )

text = FIG_RE.sub(figure, text)

body = markdown.markdown(text, extensions=["extra", "sane_lists", "toc"])

css = """
@page { size: A4; margin: 17mm 16mm 17mm 16mm; }
* { box-sizing: border-box; }
html, body { margin: 0; padding: 0; }
body {
  font-family: "Segoe UI", Arial, sans-serif;
  font-size: 10.4pt;
  line-height: 1.6;
  color: #1f2937;
  text-align: justify;
}
.doc { max-width: 100%; }
p { margin: 7px 0; }
h1 {
  font-size: 21pt; line-height: 1.25; color: #0f172a;
  margin: 0 0 10px 0; text-align: center;
}
h2 {
  font-size: 15pt; color: #0f766e; margin: 4px 0 12px 0;
  padding-bottom: 6px; border-bottom: 2px solid #0f766e;
  page-break-after: avoid; text-align: left; letter-spacing: .3px;
}
h2.plain { margin-top: 0; }
h2.center { text-align: center; border-bottom: none; }
h3 {
  font-size: 11.6pt; color: #115e59; margin: 15px 0 4px 0;
  page-break-after: avoid;
}
ul, ol { margin: 7px 0 7px 22px; padding: 0; }
li { margin: 3px 0; }
a { color: #0f766e; text-decoration: none; }
strong { color: #111827; }
em { color: #334155; }
code {
  font-family: Consolas, "Courier New", monospace;
  font-size: 9.2pt; background: #f1f5f9; color: #0f172a;
  padding: 1px 4px; border-radius: 3px;
}
hr { border: none; border-top: 1px solid #e2e8f0; margin: 16px 0; }

/* ---------- Cover ---------- */
.cover {
  min-height: 248mm;
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  text-align: center;
}
.cover-kicker {
  font-size: 12pt; letter-spacing: 5px; color: #0f766e;
  font-weight: 700; margin-bottom: 18px;
}
.cover-title {
  font-size: 24pt; line-height: 1.3; color: #0f172a;
  max-width: 155mm; margin: 0 auto 30px auto; text-align: center;
}
.cover-group { font-size: 12.5pt; color: #334155; margin-bottom: 26px; }
.cover-table { margin: 0 auto 30px auto; border: none; width: auto; font-size: 11pt; }
.cover-table td { border: none; padding: 3px 10px; vertical-align: top; text-align: left; }
.cover-table td.label { font-weight: 600; color: #0f172a; }
.cover-table td.value { color: #334155; }
.cover-footer { font-size: 12pt; line-height: 1.7; color: #0f172a; }
.cover-footer strong { font-size: 13pt; letter-spacing: .5px; }

/* ---------- Title page ---------- */
.titlepage {
  min-height: 238mm;
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  text-align: center;
}
.tp-kicker { font-size: 12pt; letter-spacing: 4px; color: #64748b; margin-bottom: 14px; }
.tp-sub { font-size: 11.5pt; color: #475569; margin: 24px 0 10px 0; }
.tp-list { text-align: left; font-size: 12pt; color: #0f172a; margin: 0 auto; }

.pagebreak { page-break-after: always; height: 0; }

/* ---------- Tables ---------- */
table {
  width: 100%; border-collapse: collapse; margin: 10px 0 14px 0;
  font-size: 9.4pt; page-break-inside: auto;
}
thead { display: table-header-group; }
tr { page-break-inside: avoid; }
th {
  background: #ecfdf5; color: #065f46; font-weight: 600; text-align: left;
  border: 1px solid #cbd5e1; padding: 6px 7px;
}
td { border: 1px solid #cbd5e1; padding: 6px 7px; vertical-align: top; text-align: left; }
.info-table { width: 100%; font-size: 11pt; }
.info-table td { border: none; padding: 5px 8px; vertical-align: top; }
.info-table td:first-child { width: 42mm; color: #334155; }
.activity-table td, .checklist td { font-size: 9.2pt; }

/* ---------- Figures ---------- */
figure.fig {
  margin: 12px 0 14px 0; padding: 0; text-align: center;
  page-break-inside: avoid;
}
figure.fig img {
  max-width: 100%; max-height: 118mm; object-fit: contain;
  border: 1px solid #cbd5e1; border-radius: 6px;
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.10);
}
figcaption {
  font-size: 9.2pt; color: #475569; margin-top: 6px; font-style: italic; text-align: center;
}
.figure-placeholder {
  margin: 14px 0 6px 0; padding: 26px 22px;
  border: 2px dashed #94a3b8; border-radius: 8px;
  background: #f8fafc; text-align: center; page-break-inside: avoid;
}
.ph-label { font-size: 9pt; letter-spacing: 3px; font-weight: 700; color: #0f766e; }
.ph-title { font-size: 12pt; font-weight: 600; color: #334155; margin: 6px 0; }
.ph-inst { font-size: 9.6pt; color: #64748b; max-width: 130mm; margin: 0 auto; }
.fig-caption {
  font-size: 9.2pt; color: #475569; font-style: italic; text-align: center; margin: 0 0 14px 0;
}

/* ---------- Misc ---------- */
.refs { font-size: 9.6pt; }
blockquote {
  margin: 10px 0; padding: 7px 11px; background: #fffbeb;
  border-left: 4px solid #f59e0b; color: #78350f; page-break-inside: avoid;
}
"""

html = f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>MONE Project Report</title>
<style>{css}</style>
</head>
<body>
<div class="doc">
{body}
</div>
</body>
</html>
"""

open(HTML, "w", encoding="utf-8").write(html)
print("html:", HTML)

if missing:
    print("GAMBAR BELUM ADA (placeholder dipakai):")
    for m in missing:
        print("  -", m)

chrome = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
profile = r"C:\Users\Raden\AppData\Local\Temp\opencode\chrome-report"
os.makedirs(profile, exist_ok=True)

cmd = [
    chrome, "--headless=new", "--disable-gpu", "--no-first-run",
    "--no-default-browser-check", f"--user-data-dir={profile}",
    "--no-pdf-header-footer", "--print-to-pdf-no-header",
    f"--print-to-pdf={PDF}",
    "file:///" + HTML.replace("\\", "/"),
]
print("running chrome...")
r = subprocess.run(cmd, capture_output=True, text=True, timeout=240)
print("exit:", r.returncode)
if r.stderr.strip():
    print(r.stderr.strip()[:800])
print("pdf exists:", os.path.exists(PDF), "size:", os.path.getsize(PDF) if os.path.exists(PDF) else 0)
