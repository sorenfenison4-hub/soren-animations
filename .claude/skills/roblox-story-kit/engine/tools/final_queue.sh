#!/bin/bash
# final.sh <slug> [workers] : queue of missing shots, longest first; skips shots whose frames are all there
cd "$(dirname "$0")/.."; s=$1; n=${2:-4}; PY=.venv/bin/python
$PY - $s > /tmp/q_$s <<'P'
import sys,os,re,json
s=sys.argv[1]; d=f"videos/{s}"; W=json.load(open(d+"/audio/words.json")); W=W if isinstance(W,list) else W["words"]
src=open(d+"/shots.py").read()
sh=[(int(a),int(b),c) for a,b,c in re.findall(r"^@S\((\d+), (\d+), (\w+)",src,re.M)]
st=lambda i:0 if i==0 else (W[i].get("start",W[i].get("s")))
end=(W[-1].get("end",W[-1].get("e")))+.6
q=[]
for a,b,c in sh:
    t0=st(b); t1=end if c=="None" else st(int(c)); f0,f1=int(t0*30)+3,int(t1*30)-2
    if any(not os.path.exists(f"{d}/frames/{f:04d}.png") for f in range(f0,f1+1)): q.append((t1-t0,a))
print("\n".join(str(a) for _,a in sorted(q,reverse=True)))
P
echo "queue: $(wc -l < /tmp/q_$s) shots"
RS_PCT=67 xargs -P $n -I{} sh -c "$PY tools/blend.py $s final {} 2 > /tmp/f_${s}_{}.log 2>&1" < /tmp/q_$s
echo "done $s: $(ls videos/$s/frames | wc -l) frames"; grep -l FAILED /tmp/f_${s}_*.log
