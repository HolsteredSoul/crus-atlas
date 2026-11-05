"""Scientific geometry plots of the six interfaces; no mesh editing."""
import json,os
from pathlib import Path
ROOT=Path(__file__).resolve().parents[4];OUT=Path(__file__).resolve().parent
os.environ['MPLCONFIGDIR']=str(ROOT/'output/pillars/anatomy/matplotlib')
import numpy as np
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.collections import LineCollection
from mpl_toolkits.mplot3d.art3d import Poly3DCollection
g=json.loads((ROOT/'output/pillars/anatomy/batch2-section-geometry.json').read_text())
cp=np.array(g['candidatePoints']);cf=np.array(g['candidateFaces'])
def segments(points,faces,axis,value):
    result=[]
    for face in faces:
        tri=points[face];delta=tri[:,axis]-value
        if min(delta)>0 or max(delta)<0:continue
        cuts=[]
        for a,b in [(0,1),(1,2),(2,0)]:
            if delta[a]*delta[b]<0:cuts.append(tri[a]+(tri[b]-tri[a])*delta[a]/(delta[a]-delta[b]))
            elif abs(delta[a])<1e-8:cuts.append(tri[a])
        if len(cuts)>=2:result.append(cuts[:2])
    return np.array(result)
def cutplot(ax,bp,bf,compfaces,axis,level,coords,point,title):
    for p,f,c,l in [(bp,bf,'#176f9e','Bone surface'),(cp,compfaces,'#ba4333','Source muscle surface')]:
        seg=segments(p,f,axis,level)
        if len(seg):ax.add_collection(LineCollection(seg[:,:,coords],colors=c,linewidths=1.7,label=l))
    ax.scatter([point[coords[0]]],[point[coords[1]]],marker='*',s=100,c='#282828',zorder=5)
    ax.autoscale();ax.set_aspect('equal');ax.margins(.2)
    names=['X medial','Y proximal','Z anterior'];ax.set_xlabel(names[coords[0]]+' / mm');ax.set_ylabel(names[coords[1]]+' / mm')
    ax.set_title(title,fontsize=10);ax.grid(alpha=.18);ax.legend(fontsize=8,loc='best')
for id,bone in g['bones'].items():
    bp=np.array(bone['points']);bf=np.array(bone['faces']);r=bone['interface'];deep=r['deepestSample'];point=np.array(deep['point'])
    compid=r['sourceComponents'][0];comp=next(c for c in g['components'] if c['seed']==compid);compfaces=cf[comp['faceIndices']]
    fig=plt.figure(figsize=(16,6.8));fig.subplots_adjust(left=.04,right=.985,top=.78,bottom=.19,wspace=.28);ax=fig.add_subplot(131,projection='3d')
    order=[0,2,1]
    ax.add_collection3d(Poly3DCollection(bp[bf][:,:,order],facecolor='#a9bdc7',edgecolor='none',alpha=.18))
    ax.add_collection3d(Poly3DCollection(cp[compfaces][:,:,order],facecolor='#bf5e55',edgecolor='none',alpha=.18))
    ax.add_collection3d(Poly3DCollection(cp[cf[r['sourceFaces']]][:,:,order],facecolor='#edab32',edgecolor='#8b5610',linewidth=.18,alpha=.9))
    both=np.vstack([bp,cp[comp['vertexIndices']]])[:,order];mid=(both.min(0)+both.max(0))/2;span=both.max(0)-both.min(0)
    ax.set(xlim=(mid[0]-span[0]*.6,mid[0]+span[0]*.6),ylim=(mid[1]-span[1]*.6,mid[1]+span[1]*.6),zlim=(mid[2]-span[2]*.6,mid[2]+span[2]*.6))
    ax.set_box_aspect(span);ax.view_init(elev=-24,azim=-63)
    ax.scatter(*point[order],color='black',marker='*',s=50)
    ax.set_xlabel('X medial / mm',fontsize=8);ax.set_ylabel('Z anterior / mm',fontsize=8);ax.set_zlabel('Y proximal / mm',fontsize=8)
    ax.tick_params(labelsize=7);ax.set_title(f"Intersecting source triangles (gold)\nSeed {compid}; {len(r['sourceFaces'])} faces / {len(r['pairs'])} pairs",fontsize=9,pad=22)
    cutplot(fig.add_subplot(132),bp,bf,compfaces,2,point[2],[0,1],point,f"Transverse cut: Z={point[2]:.3f} mm")
    cutplot(fig.add_subplot(133),bp,bf,compfaces,0,point[0],[2,1],point,f"Longitudinal cut: X={point[0]:.3f} mm")
    fig.suptitle(f"{id} — source-preserving contact review\nDeepest sampled point ({point[0]:.3f}, {point[1]:.3f}, {point[2]:.3f}) mm; interior depth {deep['depthMm']:.3f} mm",fontsize=12)
    fig.text(.5,.035,f"Black star: {deep['kind']} {deep['index']}; nearest bone polygon {deep['targetPolygon']}. Depth is 3D nearest-surface distance, not cut-plane distance.\nTriangle/coordinate membership: batch2-interface-audit.json. Source geometry is unchanged; no attachment correction or clinical validation.",ha='center',fontsize=8)
    fig.savefig(OUT/f'batch2-interface-{id}.png',dpi=140);plt.close(fig)
print('Saved six annotated interface figures')
