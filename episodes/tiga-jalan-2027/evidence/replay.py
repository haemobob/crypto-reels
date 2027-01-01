import json,urllib.request,datetime as D,concurrent.futures as F,sys
U=D.timezone.utc
def get(u): return json.load(urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0'}),timeout=30))
def bs(y):
    a=int(D.datetime(y,1,1,tzinfo=U).timestamp())
    r=get(f'https://www.bitstamp.net/api/v2/ohlc/btcusd/?step=86400&limit=370&start={a}')['data']['ohlc']
    return y,[(D.datetime.fromtimestamp(int(x['timestamp']),U).date(),*[float(x[k]) for k in('open','high','low','close')]) for x in r if D.datetime.fromtimestamp(int(x['timestamp']),U).year==y]
with F.ThreadPoolExecutor(4) as ex: Y=dict(ex.map(bs,range(2012,2027)))
json.dump({y:[[str(r[0]),*r[1:]] for r in v] for y,v in Y.items()},open(sys.argv[1],'w'))
prev=None
print('YEARS (Bitstamp): change from previous year close')
for y in sorted(Y):
    r=Y[y];b=prev or r[0][1];print(y,len(r),f'{r[-1][4]/b-1:+.1%}',r[-1][4]);prev=r[-1][4]
base=Y[2026][-1][4];print('base',base)
for y in(2015,2019,2023):
    r=Y[y];o=Y[y-1][-1][4];lo=min(r,key=lambda x:x[3]);hi=max(r,key=lambda x:x[2]);f=lambda p:f'${base*p/o:,.0f}'
    lc=min(r,key=lambda x:x[4]);hc=max(r,key=lambda x:x[4]);aft=min((x for x in r if x[0]>hc[0]),key=lambda x:x[4],default=None)
    print(y,'low',lo[0],f(lo[3]),f'{lo[3]/o-1:+.1%}','high',hi[0],f(hi[2]),f'{hi[2]/o-1:+.1%}','end',f(r[-1][4]),f'{r[-1][4]/o-1:+.1%}')
    print('   closes low',lc[0],f(lc[4]),'high',hc[0],f(hc[4]),'after high',aft and (str(aft[0]),f(aft[4]),f'{aft[4]/hc[4]-1:+.1%}'),'days below start',sum(x[4]<o for x in r),'last',max((str(x[0]) for x in r if x[4]<o),default=None))
    me=[[x for x in r if x[0].month==m][-1][4] for m in range(1,13)];print('   month ends',[f(m) for m in me])
    ms=[[x for x in r if x[0].month==m][0][1] for m in range(1,13)]
    print('   DCA 12x first of month end value',f'{sum(r[-1][4]/p for p in ms)/12-1:+.1%}','lump',f'{r[-1][4]/o-1:+.1%}')
    for L in(2,3,5,10):
        x=next((z for z in r if z[3]<=o*(1-1/L)),None);print('   ',L,'x long from day 1 gone',x and str(x[0]),end=';')
    print()
