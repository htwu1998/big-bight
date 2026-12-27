# Which files a test copy is missing or has in an older version: copydiff.py listing.json files.txt
# listing.json is what the artifact tools answer when asked for the files of the copy (path and sha256 of each), files.txt comes from src/copy.sh
import json, re, sys
t = open(sys.argv[1]).read(); t = t.replace('\\"', '"'); have = dict(re.findall(r'"path":\s*"([^"]+)"[^{}]*?"sha256":\s*"([0-9a-f]{64})"', t))
new = {}
for l in open(sys.argv[2]): n, sha, p = l.rstrip('\n').split(' ', 2); new[p] = (sha, int(n))
send = [p for p in new if have.get(p) != new[p][0]]
print(f'{len(have)} files there, {len(send)} to send, {sum(new[p][1] for p in send) / 1e6:.1f} MB'); print('\n'.join(send)); print('only there:', ', '.join(p for p in have if p not in new and p != 'index.html') or 'nothing')
