#!/usr/bin/env python3
"""Write the whole game as one self-contained HTML file: no other files, no network.

Everything index.html loads is found by reading index.html, so new js and css files
are picked up by themselves.  Run:  python3 tools/standalone.py OUT.html
"""
import base64
import json
import re
import sys
from pathlib import Path

WWW = Path(__file__).resolve().parent.parent / 'www'
MIME = {'.woff2': 'font/woff2', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
        '.gif': 'image/gif', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.wav': 'audio/wav'}


def local(base, ref):
    """The file a link points at. Stops the build when it is missing or not ours."""
    p = (base / re.split(r'[?#]', ref)[0]).resolve()
    if re.match(r'\w+:|//', ref) or WWW not in p.parents or not p.is_file():
        sys.exit(f'standalone: cannot bundle {ref!r} (from {base})')
    return p


def uri(p):
    if p.suffix.lower() not in MIME:
        sys.exit(f'standalone: unknown file type {p}')
    return f'data:{MIME[p.suffix.lower()]};base64,' + base64.b64encode(p.read_bytes()).decode()


def css(p):
    s = p.read_text(encoding='utf-8')
    if '@import' in s or '</style' in s.lower():
        sys.exit(f'standalone: {p.name} has an @import or a </style')
    return re.sub(r'''url\(\s*(['"]?)(?!data:|#|%23)([^'")]+)\1\s*\)''', lambda m: f'url({uri(local(p.parent, m[2]))})', s)


def js_safe(s):
    """Inside a <script> block these would end the script too early. The escapes mean the same in JS strings."""
    return re.sub(r'</(script)', r'<\\/\1', s, flags=re.I).replace('<!--', '<\\!--')


def js(p):
    s = p.read_text(encoding='utf-8')
    # 'art/thing.webp' written out in a script becomes the picture itself.
    ext = '|'.join(e[1:] for e in MIME)
    s = re.sub(rf'''(['"`])([\w-]+/[\w./-]+\.(?:{ext}))\1''',
               lambda m: json.dumps(uri(WWW / m[2])) if (WWW / m[2]).is_file() else m[0], s)
    for x in set(re.findall(r'''['"`](?:art|img|sfx)/[^'"`]*''', s)):
        print(f'standalone: WARNING, {p.name} builds a file name that is not bundled: {x}', file=sys.stderr)
    return js_safe(s)


def bundle(edit_js=lambda s: s, extra=''):
    """index.html with everything inside. edit_js changes every script, extra goes in just before </body>."""
    html = re.sub(r'<!--.*?-->', '', (WWW / 'index.html').read_text(encoding='utf-8'), flags=re.S)
    code = {}

    def link(m):
        rel, href = (re.search(rf'\b{a}="([^"]*)"', m[0]) for a in ('rel', 'href'))
        rel = rel[1] if rel else ''
        if rel == 'stylesheet':
            return f'<style>\n{css(local(WWW, href[1]))}\n</style>'
        if 'icon' in rel:
            return m[0].replace(href[1], uri(local(WWW, href[1])))
        return ''                                                    # preload, manifest and so on: nothing left to load

    def script(m):
        if m[1].strip() or m[3].strip():
            sys.exit(f'standalone: only plain <script src> tags are supported: {m[0]}')
        p = local(WWW, m[2])
        code[p.name] = edit_js(js(p))
        return f'<script>\n{code[p.name]}\n</script>'

    html = re.sub(r'<link\b[^>]*>', link, html)
    html = re.sub(r'(<(?:img|image|source|audio|video)\b[^>]*?\b(?:src|href)=")([^"]+)', lambda m: m[1] + uri(local(WWW, m[2])), html)
    html = re.sub(r'<script\b([^>]*?)\bsrc="([^"]+)"([^>]*)></script>', script, html)
    # ui.js draws letters into bitmaps and needs those fonts as data: every font file a script names.
    every = '\n'.join(code.values())
    fonts = {p.stem: uri(p) for p in sorted((WWW / 'fonts').glob('*.woff2')) if f"'{p.stem}'" in every or f'"{p.stem}"' in every}
    if not fonts or 'RR_FONTS' not in every:
        sys.exit('standalone: ui.js no longer reads window.RR_FONTS, or names no font files')
    html = html.replace('</head>', f'<script>window.RR_FONTS={json.dumps(fonts)}</script>\n</head>', 1)
    head, end, tail = html.rpartition('</body>')
    return head + extra + end + tail


if __name__ == '__main__':
    if len(sys.argv) != 2:
        sys.exit('Run: python3 tools/standalone.py OUT.html')
    out = Path(sys.argv[1])
    out.write_text(bundle(), encoding='utf-8')
    print(f'{out}  {out.stat().st_size / 1e6:.2f} MB')
