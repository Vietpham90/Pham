"""Tạo một sổ tay (một tệp HTML) từ thư mục có khuon.html, noi-dung.md, so-do.html, ung-dung.js, phien-ban.json.
Dùng: python3 tools/build-so-tay.py <thư mục> <tệp ra>     (vd: tcvn-7336, qcvn02)"""
import html, json, pathlib, re, sys
D = pathlib.Path(__file__).resolve().parent.parent / sys.argv[1]
out = pathlib.Path(sys.argv[2])
VER = json.loads((D / "phien-ban.json").read_text())
SVG = {f"@@{m[1]}@@": m[2].strip() for m in re.finditer(r"<!--(SVG\d)-->(.*?)(?=<!--SVG|\Z)", (D / "so-do.html").read_text(), re.S)}

def inl(s):
    s = html.escape(s.replace("\\*", "\0"), quote=False)
    s = re.sub(r"&lt;(/?su[bp])&gt;", r"<\1>", s)
    return re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", s).replace("\0", "*")
def plain(h):
    h = re.sub(r"<svg.*?</svg>", " ", h, flags=re.S)
    h = re.sub(r"</?(b|sub|sup|span)[^>]*>", "", h)
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", h))).strip()

def blocks(lines, sid):
    o, i, ck = [], 0, 0
    while i < len(lines):
        l = lines[i]
        def take(p):
            nonlocal i
            r = []
            while i < len(lines) and re.match(p, lines[i]): r.append(re.sub(p, "", lines[i])); i += 1
            return r
        if not l.strip(): i += 1
        elif l in SVG: o.append(SVG[l]); i += 1
        elif l.startswith("|"):
            rows = [[c.strip() for c in r.strip().strip("|").split("|")] for r in take(r"(?=\|)")]
            hd, body = rows[0], rows[2:]
            assert all(len(r) == len(hd) for r in body), (sid, rows[0])
            o.append('<div class="tbl" tabindex="0" role="group" aria-label="Bảng"><table><thead><tr>' + "".join(f"<th>{inl(c)}</th>" for c in hd) + "</tr></thead><tbody>"
                     + "".join("<tr>" + "".join(f"<td>{inl(c)}</td>" for c in r) + "</tr>" for r in body) + "</tbody></table></div>")
        elif l.startswith("- [ ] "):
            its = take(r"- \[ \] "); ck = 1
            o.append('<ul class="ck">' + "".join(f'<li><label><input type="checkbox" data-ck="{sid}-{n}"><span>{inl(t)}</span></label></li>' for n, t in enumerate(its, 1)) + "</ul>")
        elif l.startswith("- "): o.append("<ul>" + "".join(f"<li>{inl(t)}</li>" for t in take(r"- ")) + "</ul>")
        elif re.match(r"\d+\. ", l): o.append("<ol>" + "".join(f"<li>{inl(t)}</li>" for t in take(r"\d+\. ")) + "</ol>")
        elif l.startswith("=ct "): o.append('<div class="ct" tabindex="0" role="group" aria-label="Công thức">' + "<br>".join(inl(t) for t in take(r"=ct ")) + "</div>")
        else: o.append(f"<p>{inl(l)}</p>"); i += 1
    return "\n".join(o), bool(ck)

secs, ckid = [], ""
for n, part in enumerate(re.split(r"^# ", (D / "noi-dung.md").read_text(), flags=re.M)[1:], 1):
    t, _, rest = part.partition("\n")
    lead, *subs = re.split(r"^## ", rest, flags=re.M)
    lh, _ = blocks(lead.split("\n"), f"m{n}"); S = []
    for k, sp in enumerate(subs, 1):
        st, _, sb = sp.partition("\n"); sid = f"m{n}-{k}"
        h, ck = blocks(sb.split("\n"), sid)
        if ck: ckid = sid
        th = f"{n}.{k} {inl(st.strip())}"
        S.append({"id": sid, "t": plain(th), "th": th, "html": h, "ck": ck, "txt": plain(h)})
    tx = plain(lh); d = tx or " · ".join(x["t"].split(" ", 1)[1] for x in S)
    if len(d) > 130: d = d[:130].rsplit(" ", 1)[0] + "…"
    secs.append({"id": f"m{n}", "n": str(n), "t": t.strip(), "lead": lh, "subs": S, "d": d, "txt": tx})
js = lambda x: json.dumps(x, ensure_ascii=False).replace("</", "<\\/")
data = f'const SECS = {js(secs)};\nconst CK_ID = "{ckid}", APP_VER = {js(VER)};'
page = (D / "khuon.html").read_text().replace("__CK__", ckid).replace("__DATA__", data).replace("__APP__", (D / "ung-dung.js").read_text().replace("</script", "<\\/script"))
out.write_text(page); print(out, len(page), "mục:", len(secs), "khối:", sum(len(s["subs"]) for s in secs))
