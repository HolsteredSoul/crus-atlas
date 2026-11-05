"""Source-derived scientific views, with no mesh repair or production writes."""
import json,os
from pathlib import Path
OUT=Path(__file__).resolve().parent;ROOT=OUT.parents[4]
os.environ['MPLCONFIGDIR']=str(ROOT/'output/pillars/anatomy/batch3/matplotlib')
import numpy as np
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.collections import LineCollection,PolyCollection
from matplotlib.lines import Line2D
from matplotlib.ticker import MaxNLocator
from mpl_toolkits.mplot3d.art3d import Poly3DCollection
g=json.loads((ROOT/'output/pillars/anatomy/batch3/geometry.json').read_text())
a=json.loads((OUT/'fhb-audit.json').read_text())
meshes=g['atlas']|g['candidates']
for m in meshes.values():
    m['p']=np.array(m['points']);m['t']=np.array(m['triangles'])
colors={'medial':'#c4383f','lateral':'#ea8b24','fhl_tendon':'#188c8c','sesamoids':'#443987','toe_1_proximal':'#477da8',
        'metatarsal_1':'#9faebb','medial_cuneiform':'#bcc6cc','lateral_cuneiform':'#bcc6cc','cuboid':'#bcc6cc',
        'abductor_hallucis':'#b66aa1','tp_tendon':'#5b9b74'}
labels={'medial':'FHB medial head','lateral':'FHB lateral head','fhl_tendon':'FHL tendon','sesamoids':'Sesamoids',
        'toe_1_proximal':'Hallux proximal phalanx','metatarsal_1':'First metatarsal','abductor_hallucis':'Abductor hallucis','tp_tendon':'TP tendon'}
def segments(m,axis,level):
    result=[]
    for tri in m['p'][m['t']]:
        delta=tri[:,axis]-level
        if min(delta)>0 or max(delta)<0:continue
        cuts=[]
        for i,j in [(0,1),(1,2),(2,0)]:
            if delta[i]*delta[j]<0:cuts.append(tri[i]+(tri[j]-tri[i])*delta[i]/(delta[i]-delta[j]))
            elif abs(delta[i])<1e-8:cuts.append(tri[i])
        if len(cuts)>=2:result.append(cuts[:2])
    return np.array(result)
def cuts(ax,ids,axis,level,coords):
    for id in ids:
        ss=segments(meshes[id],axis,level)
        if len(ss):ax.add_collection(LineCollection(ss[:,:,coords],colors=colors.get(id,'#808080'),linewidths=1.7,label=labels.get(id,id)))
    ax.autoscale();ax.set_aspect('equal');ax.margins(.15);ax.grid(alpha=.15)
    names=['X medial / nominal mm','Y proximal / nominal mm','Z anterior / nominal mm']
    ax.set_xlabel(names[coords[0]],fontsize=9);ax.set_ylabel(names[coords[1]],fontsize=9)
    ax.tick_params(labelsize=8)
def legend(ids):return [Line2D([0],[0],color=colors.get(i,'#808080'),lw=3,label=labels.get(i,i.replace('_',' '))) for i in ids]
ids=['medial_cuneiform','lateral_cuneiform','cuboid','metatarsal_1','toe_1_proximal','sesamoids','medial','lateral','fhl_tendon']
fig,axs=plt.subplots(1,2,figsize=(13,8));fig.subplots_adjust(left=.07,right=.98,top=.87,bottom=.22,wspace=.23)
for ax,coords in zip(axs,[[0,2],[2,1]]):
    for id in ids:
        m=meshes[id]
        ax.add_collection(PolyCollection(m['p'][m['t']][:,:,coords],facecolors=colors[id],edgecolors='none',alpha=.45 if id in ['medial','lateral','fhl_tendon','sesamoids'] else .1))
    ax.set_aspect('equal');ax.grid(alpha=.12)
axs[0].set(xlim=(-35,30),ylim=(15,150),xlabel='X medial / nominal mm',ylabel='Z anterior / nominal mm',title='Plantar projection (+X medial to right)')
axs[1].set(xlim=(15,150),ylim=(0,65),xlabel='Z anterior / nominal mm',ylabel='Y proximal / nominal mm',title='Side projection (superposition is not contact)')
axs[0].annotate('Proximal source ends',xy=(9,41),xytext=(-29,27),arrowprops={'arrowstyle':'->'},fontsize=9)
axs[0].annotate('Distal source ends',xy=(12,122),xytext=(-30,138),arrowprops={'arrowstyle':'->'},fontsize=9)
fig.suptitle('FHB: two complete source objects in the unchanged atlas frame',fontsize=15)
fig.legend(handles=legend(ids),loc='lower center',bbox_to_anchor=(.5,.075),ncol=3,fontsize=9)
fig.text(.5,.025,'Orthographic surface projections. No mesh displacement, repair or attachment inference.\nZ-Anatomy CC BY-SA 4.0; upstream BodyParts3D CC BY-SA 2.1 Japan.',ha='center',fontsize=9)
fig.savefig(OUT/'fhb-course.png',dpi=150);plt.close(fig)
fig,axs=plt.subplots(1,4,figsize=(16,5.5));fig.subplots_adjust(left=.045,right=.99,top=.78,bottom=.31,wspace=.3)
ids=['medial','lateral','fhl_tendon','metatarsal_1','sesamoids','toe_1_proximal']
for ax,level in zip(axs,[60,90,110,120]):
    cuts(ax,ids,2,level,[0,1]);ax.set_title(f'Z = {level} mm',fontsize=11)
    ax.set_xlim(-10,25);ax.set_ylim(0,55)
fig.suptitle('Serial cross-sections: FHB heads, FHL and first-ray bones\nEach section is in the same atlas coordinate frame; depth increases upward.',fontsize=13)
fig.legend(handles=legend(ids),loc='lower center',bbox_to_anchor=(.5,.065),ncol=3,fontsize=9)
fig.text(.5,.025,'Sections are direct triangle-plane intersections. Empty curves mean no surface at that plane, not anatomical absence. Source objects unchanged.',ha='center',fontsize=8)
fig.savefig(OUT/'fhb-serial-sections.png',dpi=150);plt.close(fig)
# Every real-anatomy interface with classified interior samples receives orthogonal sections.
saved=[]
for head,entry in a['candidates'].items():
    for id,r in entry['interfaces'].items():
        if id in ['medial','lateral'] or not r['pairs']:continue
        if entry['screen'][id]['type']!='bone' and id not in ['fhl_tendon','foot_lumbricals']:continue
        deep=r['deepestSample'];sample=deep or r['crossingSample']
        assert sample
        p=np.array(sample['point']);m=meshes[head];t=meshes[id]
        fig=plt.figure(figsize=(15,6.6));fig.subplots_adjust(left=.05,right=.98,top=.79,bottom=.2,wspace=.3)
        ax=fig.add_subplot(131,projection='3d');order=[0,2,1]
        for mm,c in [(t,colors.get(id,'#777777')),(m,colors[head])]:
            ax.add_collection3d(Poly3DCollection(mm['p'][mm['t']][:,:,order],facecolor=c,edgecolor='none',alpha=.15))
        sf=sorted({pair['sourceTriangle'] for pair in r['pairs']})
        if sf:ax.add_collection3d(Poly3DCollection(m['p'][m['t'][sf]][:,:,order],facecolor='#f0bc32',edgecolor='#8b5c16',linewidth=.25,alpha=.9))
        both=np.vstack([m['p'],t['p']])[:,order]
        lo=both.min(0);hi=both.max(0)
        # FHL/TP are long leg tendons: set the evidence viewport to the candidate extent.
        if id in ['fhl_tendon','tp_tendon']:
            lo=m['p'][:,order].min(0)-6;hi=m['p'][:,order].max(0)+6
        ax.set(xlim=(lo[0],hi[0]),ylim=(lo[1],hi[1]),zlim=(lo[2],hi[2]));ax.set_box_aspect(hi-lo);ax.view_init(elev=-23,azim=-65)
        ax.scatter(*p[order],s=65,c='black',marker='*');ax.tick_params(labelsize=7)
        for axis in [ax.xaxis,ax.yaxis,ax.zaxis]:axis.set_major_locator(MaxNLocator(3))
        ax.set_title(f"3D axes: X medial / Z anterior / Y proximal\nCrossing triangles (gold): {len(r['sourcePolygons'])} polygons / {len(r['pairs'])} pairs",fontsize=9,pad=22)
        for index,axis,coords in [(132,2,[0,1]),(133,0,[2,1])]:
            ax=fig.add_subplot(index);cuts(ax,[id,head],axis,p[axis],coords)
            ax.scatter(*p[coords],c='black',s=80,marker='*',zorder=5)
            ax.set_title(f"{'Transverse Z' if axis==2 else 'Longitudinal X'} = {p[axis]:.3f} mm",fontsize=10)
            if id in ['fhl_tendon','tp_tendon']:
                ax.set_xlim(p[coords[0]]-15,p[coords[0]]+15);ax.set_ylim(p[coords[1]]-15,p[coords[1]]+15)
            ax.legend(fontsize=8)
        description=f"Deepest sampled interior point; depth {deep['depthMm']:.3f} mm" if deep else 'Verified triangle-edge crossing (no interior-depth claim)'
        detail=f"source {deep['kind']} {deep['index']}; nearest target polygon {deep['targetPolygon']}" if deep else f"source polygon {sample['sourcePolygon']}; target polygon {sample['targetPolygon']}"
        fig.suptitle(f"FHB {head} head vs {id.replace('_',' ')}\n{description}\n({p[0]:.3f}, {p[1]:.3f}, {p[2]:.3f}) nominal mm",fontsize=12)
        fig.text(.5,.04,f"Star: {detail}. Depth, where stated, is 3D nearest-surface distance.\nSampled lower bound, not a clinical tolerance. Face membership and ray votes: fhb-audit.json. Geometry unchanged.",ha='center',fontsize=8)
        name=f'fhb-{head}-{id}.png';fig.savefig(OUT/name,dpi=140);plt.close(fig);saved.append(name)
print(json.dumps({'overview':['fhb-course.png','fhb-serial-sections.png'],'interfaces':saved}))
