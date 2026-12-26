# mảng tối nháy sau khi đã bù chuyển động camera: nắn khung trước và khung sau về khung giữa (homography), rồi so
import sys,cv2,numpy as np
def doc(f):
    c=cv2.VideoCapture(f); r=[]
    while True:
        ok,x=c.read()
        if not ok: return r
        r.append(cv2.resize(cv2.cvtColor(x,cv2.COLOR_BGR2GRAY),(540,960),interpolation=cv2.INTER_AREA))
orb=cv2.ORB_create(2500); mk=np.full((960,540),255,np.uint8); mk[:215]=0; mk[690:]=0   # bỏ dải tiêu đề, phụ đề, thẻ liên hệ, dòng nguồn: chữ đứng yên trên nền chạy làm báo nhầm
def nan(a,b,ka,kb):
    m=cv2.BFMatcher(cv2.NORM_HAMMING,crossCheck=True).match(ka[1],kb[1]); H,ok=cv2.findHomography(np.float32([ka[0][i.queryIdx].pt for i in m]),np.float32([kb[0][i.trainIdx].pt for i in m]),cv2.RANSAC,2)
    if H is None or ok.sum()<60: return None
    w=cv2.warpPerspective(a,H,(540,960)); v=cv2.warpPerspective(mk,H,(540,960),flags=cv2.INTER_NEAREST)>0; return w.astype(np.float32),v
for f in sys.argv[1:]:
    F=doc(f); K=[orb.detectAndCompute(x,mk) for x in F]; ra=[]; hong=0
    for i in range(1,len(F)-1):
        p,q=nan(F[i-1],F[i],K[i-1],K[i]),nan(F[i+1],F[i],K[i+1],K[i])
        if not p or not q: hong+=1; continue
        v=(p[1]&q[1]&(mk>0)).astype(np.float32); d=[cv2.blur((x-F[i])*v,(45,45))/np.maximum(cv2.blur(v,(45,45)),1e-3) for x in (p[0],q[0])]
        e=np.minimum(*d)*(cv2.blur(v,(45,45))>.9); ra.append((float(e.max()),i))
    n=[x for x in ra if x[0]>=5]; print(f,len(F),'khung | nháy (>=5):',len(n),'| không nắn được:',hong,'| mạnh nhất:',[(round(a,1),i) for a,i in sorted(ra,reverse=True)[:6]])
