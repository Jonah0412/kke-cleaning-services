#!/usr/bin/env python3
"""Make an upload-ready copy of the website for a real domain.

Usage:  python3 tools/build_site.py www.example.com

It writes dist/site (upload its contents to the hosting's public_html) and dist/site.zip.
The files in this repository are not changed.
"""
import datetime, pathlib, re, shutil, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
OLD = "https://jonah0412.github.io/kke-cleaning-services/"
PUBLIC = ["index.html", "404.html", "robots.txt", "sitemap.xml", "about", "services", "work", "contact", "privacy", "assets", "backend"]

def main():
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    host = re.sub(r"^https?://", "", sys.argv[1].strip().lower()).strip("/")
    if not re.fullmatch(r"[a-z0-9-]+(\.[a-z0-9-]+)+", host):
        sys.exit(f"That does not look like a domain: {host}")
    new = f"https://{host}/"
    out = ROOT / "dist" / "site"
    shutil.rmtree(out, ignore_errors=True)
    out.mkdir(parents=True)
    for name in PUBLIC:
        source = ROOT / name
        if source.is_dir():
            shutil.copytree(source, out / name, ignore=shutil.ignore_patterns(".DS_Store", "*.csv"))
        else:
            shutil.copy2(source, out / name)
    today = datetime.date.today().isoformat()
    for path in out.rglob("*"):
        if path.suffix not in {".html", ".txt", ".xml"}:
            continue
        text = path.read_text(encoding="utf-8").replace(OLD, new).replace("/kke-cleaning-services/", "/")
        if path.name == "sitemap.xml":
            text = re.sub(r"<lastmod>[^<]*</lastmod>", f"<lastmod>{today}</lastmod>", text)
        path.write_text(text, encoding="utf-8")
    htaccess = (ROOT / "tools" / "htaccess.txt").read_text(encoding="utf-8")
    htaccess = htaccess.replace("__HOST_RE__", re.escape(host)).replace("__HOST__", host)
    (out / ".htaccess").write_text(htaccess, encoding="utf-8")
    left = [str(p.relative_to(out)) for p in out.rglob("*") if p.suffix in {".html", ".txt", ".xml"} and "github.io" in p.read_text(encoding="utf-8")]
    if left:
        sys.exit(f"Old address still found in: {', '.join(left)}")
    shutil.make_archive(str(ROOT / "dist" / "site"), "zip", out)
    print(f"Ready for {new}\n  folder: {out}\n  zip:    {ROOT / 'dist' / 'site.zip'}")

if __name__ == "__main__":
    main()
