"""Build the wheel data from a site's own doctrine groups (doctrine.virtues()[1]); same text as the Virtues page below it."""
import re, html, json
def _parse(body, name):
    ps=[html.unescape(re.sub(r'<[^>]+>','',x)).strip() for x in re.findall(r'<p>(.*?)</p>',body,re.S)]
    ps=[p for p in ps if p and p!=name]            # source quirk: Wisdom body begins with a stray "Wisdom" line
    d=''
    if ps and ps[0].startswith('Definition:'): d=ps[0][len('Definition:'):].strip(); ps=ps[1:]
    return d,(ps[0] if ps else '')
def wheel_data(groups):
    out=[]
    for (a,b),ps in groups:
        d,t=_parse(b,a)
        subs=[]
        for p,pb in ps:
            pd,pt=_parse(pb,p); subs.append({'id':p.lower(),'name':p,'definition':pd,'text':pt})
        out.append({'id':a.lower(),'name':a,'definition':d,'text':t,'subs':subs})
    return out
def data_script(groups):
    return '<script>window.VIRTUE_WHEEL='+json.dumps(wheel_data(groups),ensure_ascii=False).replace('</','<\\/')+';</script>'
