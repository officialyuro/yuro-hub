#!/usr/bin/env python3
"""Put a finished regular post on the yurohq.com home page.
Usage (from the repo folder): python3 tools/update_site.py <post.json> <slide 1 jpg>
bell: updates the closing figures and its cover. rate, ahead, week, month: updates that cover.
Catching up a missed post: a small post.json is enough: {"post","day","slides":[{"alt"}]}, and for bell "facts" {"session_date","closes","sources"} from the Desk item's research. The cover is the first picture of the Buffer post.
Changes only index.html (between its auto markers) and assets/studio/p-<type>.webp. Prints UPDATED, SAME or BLOCKED."""
import sys,json,re,html,hashlib,io,os
from datetime import date,datetime,timedelta
from zoneinfo import ZoneInfo
from PIL import Image
def stop(m): print('BLOCKED:',m); sys.exit(1)
def block(s,k):
    m=re.findall(r'<!--auto:%s(?: [\d-]+)?-->.*?<!--/auto:%s-->'%(k,k),s,flags=re.S)
    if len(m)!=1: stop(f'marker {k} found {len(m)} times in index.html')
    return m[0]
def main():
    if len(sys.argv)!=3: stop('give post.json and the slide 1 picture')
    p=json.load(open(sys.argv[1])); k=p.get('post'); day=p.get('day','')
    if k not in('bell','rate','ahead','week','month'): stop(f'unknown post type {k}')
    try: D=date.fromisoformat(day)
    except ValueError: stop('day must be YYYY-MM-DD')
    if abs((D-datetime.now(ZoneInfo('America/New_York')).date()).days)>7 and '--any-day' not in os.environ.get('SITE_TEST',''): stop(f'day {day} is not within 7 days of today')
    s=open('index.html',encoding='utf-8').read(); old=block(s,k)
    was=re.match(r'<!--auto:\w+ ([\d-]+)-->',old)
    if was and was.group(1)>day: stop(f'the site already shows a newer {k} ({was.group(1)})')
    im=Image.open(sys.argv[2]).convert('RGB')
    if abs(im.width/im.height-.8)>.01: stop(f'cover must be 4:5, got {im.size}')
    b=io.BytesIO(); im.resize((640,800),Image.LANCZOS).save(b,'WEBP',quality=84); b=b.getvalue()
    clean=lambda t:re.sub(r'\s+',' ',re.sub(r'\[/?[a-z]?\]','',str(t))).strip()
    c=p['slides'][0]; alt=clean(c.get('alt') or ' '.join(str(c.get(x,'')) for x in('line1','big')))
    if not alt: stop('slide 1 needs alt text')
    new=f'<!--auto:{k} {day}--><img src="/assets/studio/p-{k}.webp?v={hashlib.md5(b).hexdigest()[:8]}" alt="{html.escape(alt)}"><!--/auto:{k}-->'
    out=s.replace(old,new)
    if k=='bell':
        f=p['facts']; sd=f['session_date']
        if sd!=day: stop('session_date and day differ')
        pct={}
        for i in('sp500','nasdaq','dow'):
            q=f['closes'][i]; v=(q['close']/q['prev']-1)*100
            if len(q.get('sources') or f.get('sources') or [])<2: stop(f'{i} needs two sources')
            if abs(v)>15: stop(f'{i} moved {v:.2f}%, check the figures')
            pct[i]=round(v,2)
        said=[round(float(x[1]),2) for x in c.get('indices',[])]
        if said and any(abs(x-y)>.011 for x,y in zip(said,pct.values())): stop(f'cover says {said}, closes give {list(pct.values())}')
        n=D+timedelta(8) # the figures carry their date, so they stay up unless the site has had no closing bell for a week
        until=datetime(n.year,n.month,n.day,22,tzinfo=ZoneInfo('America/New_York')).astimezone(ZoneInfo('UTC')).strftime('%Y-%m-%dT%H:%M:%SZ')
        cell=lambda t,v:f'<div><dt>{t}</dt><dd'+(' class="dn" aria-label="down %.2f%%"'%-v if v<0 else ' class="fl"' if v==0 else ' aria-label="up %.2f%%"'%v)+f'>{abs(v):.2f}%</dd></div>'
        out=out.replace(block(out,'close'),f'<!--auto:close--><dl class="idx" id="idx" data-until="{until}"><div class="w"><p>{D:%A}’s close, <br>{D.day} {D:%B %Y}</p>{cell("S&amp;P 500",pct["sp500"])}{cell("Nasdaq",pct["nasdaq"])}{cell("Dow",pct["dow"])}</div></dl><!--/auto:close-->')
    if out==s: print('SAME: nothing to change'); return
    open(f'assets/studio/p-{k}.webp','wb').write(b); open('index.html','w',encoding='utf-8').write(out)
    print(f'UPDATED: {k} {day}')
main()
