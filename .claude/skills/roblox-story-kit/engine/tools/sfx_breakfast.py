import numpy as np, wave, sys
SR=44100
def save(p,x):
    x=np.clip(x/np.max(np.abs(x))*0.9,-1,1); d=(x*32767).astype(np.int16)
    w=wave.open(p,'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(d.tobytes()); w.close()
rng=np.random.default_rng(1)
# chomp: two crunchy bites
t=np.arange(int(SR*0.32))/SR
x=np.zeros_like(t)
for st in (0.0,0.12):
    m=(t>=st); tt=t[m]-st
    x[m]+= rng.standard_normal(m.sum())*np.exp(-tt*38)*0.9 + np.sin(2*np.pi*110*tt)*np.exp(-tt*30)
save(sys.argv[1]+'/chomp.wav',x)
# gulp: descending glug
t=np.arange(int(SR*0.38))/SR
f=420*np.exp(-t*5)+90
ph=2*np.pi*np.cumsum(f)/SR
env=np.sin(np.pi*np.clip(t/0.38,0,1))**0.6
save(sys.argv[1]+'/gulp.wav',np.sin(ph)*env + 0.3*np.sin(2*ph)*env)
# flame: roaring noise burst
t=np.arange(int(SR*0.9))/SR
n=rng.standard_normal(len(t)); lp=np.convolve(n,np.ones(30)/30,'same')
env=np.minimum(t/0.05,1)*np.exp(-np.maximum(t-0.5,0)*8)
save(sys.argv[1]+'/flame.wav',lp*env*(1+0.4*np.sin(2*np.pi*13*t)))
# inflate: rising whistle
t=np.arange(int(SR*0.6))/SR
f=200+900*t/0.6
save(sys.argv[1]+'/inflate.wav',np.sin(2*np.pi*np.cumsum(f)/SR)*np.minimum(t/0.03,1)*0.8 + 0.2*rng.standard_normal(len(t))*np.exp(-t*3))
