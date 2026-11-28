import json
import datetime
import os
import urllib.request

TOKEN = os.environ.get('GITHUB_TOKEN', '')
REPO = 'l52100/ltynb'

req = urllib.request.Request(
    'https://api.github.com/repos/%s/releases?per_page=100' % REPO,
    headers={
        'Accept': 'application/vnd.github+json',
        'Authorization': 'token ' + TOKEN,
        'User-Agent': 'dlcount-bot',
    },
)
rels = json.load(urllib.request.urlopen(req, timeout=30))
if not isinstance(rels, list):
    raise SystemExit('API 返回异常: %r' % (rels,))

m = {'homework': 0, 'baodeng': 0, 'welcome': 0}
keys = {'AIHomeworkPro': 'homework', 'AutoBaoDeng': 'baodeng', 'WelcomeBot': 'welcome'}
for r in rels:
    for a in r.get('assets', []):
        for pre, k in keys.items():
            if a['name'].startswith(pre):
                m[k] += a.get('download_count', 0)

m['updated'] = datetime.datetime.utcnow().strftime('%Y-%m-%dT%H:%M:%SZ')
with open('downloads.json', 'w', encoding='utf-8') as f:
    json.dump(m, f, ensure_ascii=False, indent=2)
print(m)
