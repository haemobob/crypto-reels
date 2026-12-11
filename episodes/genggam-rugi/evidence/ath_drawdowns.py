# Top-100 drawdowns from all-time high (CoinGecko /coins/markets, fetched 11 Dec 2026 ~14:35 UTC).
# Usage: python3 -I ath_drawdowns.py coingecko-markets-p1-2026-12-11.json coingecko-markets-p2-2026-12-11.json
# Excludes stablecoins, pegged, wrapped/staked/bridged derivatives and tokenized funds, then takes the first 100 by market cap.
import json,sys,collections
coins=json.load(open(sys.argv[1]))+json.load(open(sys.argv[2]))
FUND={'eursafo','jaaa','eutbl','safo','pc0000031'}
STABLE={'usdt','usdc','dai','fdusd','tusd','usde','usds','pyusd','usd1','usdd','frax','busd','rlusd','usdtb','usdf','gho','lusd','crvusd','susds','susde','bfusd','usdg','usdx','eurc','xaut','paxg','buidl','ustb','usyc','ousg','usdy','benji','syrupusdc','usd0'}
def skip(c):
    s=c['symbol'].lower(); n=c['name'].lower()
    if s in STABLE: return 'stable'
    if s in FUND: return 'fund'
    if any(k in n for k in ['wrapped','staked','bridged','liquid staking','restaked','stake','usd','dollar','euro','gold','treasury','tokenized','binance-peg','coinbase wrapped','lido','rocket pool','mantle staked','jito','kelp','ether.fi','renzo']): return 'derivative'
    if c['current_price'] and 0.97<c['current_price']<1.03 and (c.get('ath') or 0)<1.3: return 'pegged'
    return None
kept=[];sk=collections.Counter()
for c in coins:
    r=skip(c)
    if r: sk[r]+=1; continue
    kept.append(c)
top=kept[:100]
print('skipped in top200:',dict(sk),'| kept top100 ranks',top[0]['market_cap_rank'],'-',top[-1]['market_cap_rank'])
d=[c['ath_change_percentage'] for c in top if c.get('ath_change_percentage') is not None]
for th in [-50,-70,-80,-90]:
    print(f'below ATH by more than {-th}%:', sum(1 for x in d if x< th),'/',len(d))
years=collections.Counter(c['ath_date'][:4] for c in top if c.get('ath_date'))
print('ATH year:',sorted(years.items()))
med=sorted(d)[len(d)//2]; print('median drawdown from ATH: %.1f%%'%med)
print('last_updated sample:',top[0].get('last_updated'))
print('BTC',top[0]['current_price'],top[0]['ath'],top[0]['ath_date'][:10],round(top[0]['ath_change_percentage'],1))
for c in top[:100]:
    print(f"{c['market_cap_rank']:>4} {c['symbol']:<8} {c['ath_change_percentage']:>7.1f}% ATH {c['ath_date'][:10]}")
