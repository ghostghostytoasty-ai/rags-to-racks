"""Bundle the phone preview or tester without external scripts, images or fonts."""
import base64
import json
import re
import sys
from pathlib import Path

WWW = Path(__file__).resolve().parent.parent / 'www'


def uri(path, mime):
    return 'data:' + mime + ';base64,' + base64.b64encode(path.read_bytes()).decode('ascii')


def inline_game(html):
    css = ''.join((WWW / n).read_text() for n in re.findall(r'<link rel="stylesheet" href="([\w-]+\.css)[^"]*">', html))
    css = (WWW / 'fonts/fonts.css').read_text().replace('url(', 'url(fonts/') + css
    css = re.sub(r'url\((fonts/[^)]+\.woff2)\)',
                 lambda m: 'url(' + uri(WWW / m[1], 'font/woff2') + ')', css)
    html = html.replace('<link rel="stylesheet" href="fonts/fonts.css">', '')
    html = re.sub(r'<link rel="stylesheet" href="mobile\.css[^"]*">', lambda m: '<style>' + css + '</style>', html)
    html = re.sub(r'<link rel="stylesheet" href="[\w-]+\.css[^"]*">', '', html)
    html = re.sub(r'<script src="([\w-]+\.js)(?:\?v=\d+)?"></script>',
                  lambda m: '<script>\n' + (WWW / m[1]).read_text() + '\n</script>', html)
    images = {p.stem: uri(p, 'image/webp') for p in (WWW/'art').glob('*.webp')}
    html = html.replace('<link rel="preload" as="image" href="art/bedroom.webp">', '')
    html = html.replace('art/icon.png?v=14', uri(WWW/'art/icon.png', 'image/png'))
    html = html.replace('art/bedroom.webp', images['bedroom'])
    css_left = re.search(r'href="[\w-]+\.css', html)
    assert not css_left
    source = 'const plate=()=>`art/${ROOMS[S.loc]}.webp`;'
    assert source in html
    return html.replace(source, 'const plates=' + json.dumps(images) +
                        ';const plate=()=>plates[ROOMS[S.loc]];')


def phone_preview():
    frame = (WWW / 'phone.html').read_text()
    game = inline_game((WWW / 'index.html').read_text())
    # srcdoc inherits the preview's origin. Use a separate save slot from the live game.
    game = game.replace('rags-to-racks-', 'rags-to-racks-preview-')
    game = game.replace('var q=new URLSearchParams(location.search)',
                        "var q=new URLSearchParams('sat=__SAT__&sab=__SAB__')")
    frame = frame.replace('<link rel="stylesheet" href="fonts/fonts.css">','')
    source = 'fr.src=`index.html?sat=${v.sat}&sab=${v.sab}`'
    assert source in frame
    frame = frame.replace(source, "fr.srcdoc=gameHTML.replace('__SAT__',v.sat).replace('__SAB__',v.sab)")
    safe = json.dumps(game, ensure_ascii=True).replace('<', r'\u003c')
    return frame.replace('<script>', '<script>\nconst gameHTML=' + safe + ';\n', 1)


if __name__ == '__main__':
    Path(sys.argv[1]).write_text(phone_preview(), encoding='utf-8')
