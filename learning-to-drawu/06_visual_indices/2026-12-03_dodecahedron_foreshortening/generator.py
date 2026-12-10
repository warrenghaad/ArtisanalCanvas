"""Exact raster drawing studies of a regular dodecahedron.

All images use orthographic (parallel) projection. No generated/vector assets.
Run this file to reproduce the PNGs, GIF, and verification metadata.
"""
from pathlib import Path
import json
import math
import numpy as np
from scipy.spatial import ConvexHull
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import Polygon, Circle, FancyArrowPatch
from PIL import Image

OUT = Path(__file__).resolve().parent
PHI = (1 + np.sqrt(5)) / 2
BG = '#fbfaf6'
INK = '#263941'
MUTED = '#67757b'
GUIDE = '#bac2c5'
TEAL = '#237e7b'
GOLD = '#bb8733'
AMBER = '#e8be68'
plt.rcParams.update({'font.family':'DejaVu Sans', 'font.size':13,
                     'figure.facecolor':BG, 'axes.facecolor':BG,
                     'savefig.facecolor':BG, 'text.color':INK})


def mesh():
    v = []
    for a in (-1,1):
        for b in (-1,1):
            for c in (-1,1):
                v.append((a,b,c))
    for a in (-1,1):
        for b in (-1,1):
            v.extend(((0,a/PHI,b*PHI),(a/PHI,b*PHI,0),(a*PHI,0,b/PHI)))
    v=np.asarray(v, dtype=float)
    hull=ConvexHull(v)
    groups={}
    for tri, eq in zip(hull.simplices,hull.equations):
        key=tuple(np.round(eq,9))
        groups.setdefault(key,set()).update(map(int,tri))
    faces=[]; normals=[]
    for eq, ids in groups.items():
        n=np.asarray(eq[:3]); n/=np.linalg.norm(n)
        ids=list(ids)
        c=v[ids].mean(axis=0)
        u=v[ids[0]]-c; u/=np.linalg.norm(u)
        w=np.cross(n,u)
        ids.sort(key=lambda i:np.arctan2((v[i]-c)@w,(v[i]-c)@u))
        faces.append(ids); normals.append(n)
    normals=np.asarray(normals)
    n=normals[0]
    u=np.cross(n,np.array([0.,0.,1.])); u/=np.linalg.norm(u)
    w=np.cross(n,u)
    frame=np.stack((u,w,n),axis=1)
    v=v@frame; normals=normals@frame
    # Force a front-face corner to point down, for the user's head/chin analogy.
    face0=faces[0]
    ang=np.arctan2(v[face0[0],1],v[face0[0],0])
    alpha=-np.pi/2-ang
    rz=np.array([[np.cos(alpha),-np.sin(alpha),0],
                 [np.sin(alpha), np.cos(alpha),0],[0,0,1]])
    v=v@rz.T; normals=normals@rz.T
    # A at the downward corner; B-E counterclockwise around the image.
    face0=sorted(face0,key=lambda i:(np.arctan2(v[i,1],v[i,0])+np.pi/2)%(2*np.pi))
    # Numerical wraparound can put the down corner last.
    k=int(np.argmin([v[i,1] for i in face0]))
    face0=face0[k:]+face0[:k]
    faces[0]=face0
    edges={}
    for fi,f in enumerate(faces):
        for a,b in zip(f,f[1:]+f[:1]):
            edges.setdefault(tuple(sorted((a,b))),[]).append(fi)
    return v,faces,normals,edges


V,F,N,E=mesh()
R=float(np.linalg.norm(V[F[0][0],:2]))
OUTER=PHI*R
LABELS={i:chr(65+j) for j,i in enumerate(F[0])}


def rotation(yaw=0,pitch=0):
    y,p=np.radians([yaw,pitch])
    ry=np.array([[np.cos(y),0,np.sin(y)],[0,1,0],[-np.sin(y),0,np.cos(y)]])
    rx=np.array([[1,0,0],[0,np.cos(p),-np.sin(p)],[0,np.sin(p),np.cos(p)]])
    return rx@ry


def color_mix(hexcolor,white=0):
    rgb=np.asarray(matplotlib.colors.to_rgb(hexcolor))
    return rgb*(1-white)+np.ones(3)*white


def setup(ax,limit=2.12):
    ax.set_aspect('equal'); ax.axis('off')
    ax.set_xlim(-limit,limit); ax.set_ylim(-limit,limit)


def draw_solid(ax,yaw=0,pitch=0,labels=True,hidden=False,label_p=True):
    rot=rotation(yaw,pitch)
    vv=V@rot.T; nn=N@rot.T
    vis=nn[:,2]>1e-7
    light=np.array([-.5,.7,.8]);light/=np.linalg.norm(light)
    # Convex faces sort by mean z; there is no perspective depth scaling.
    for fi in sorted(np.flatnonzero(vis),key=lambda k:vv[F[k],2].mean()):
        intensity=(nn[fi]@light+1)/2
        base=AMBER if fi==0 else '#9cbbc0'
        col=color_mix(base,.08+.58*intensity)
        ax.add_patch(Polygon(vv[F[fi],:2],closed=True,facecolor=col,
                             edgecolor='none',zorder=3))
    if hidden:
        for (a,b),adj in E.items():
            if not any(vis[k] for k in adj):
                ax.plot(vv[[a,b],0],vv[[a,b],1],color=GUIDE,lw=.65,
                        ls=(0,(3,4)),zorder=1)
    for (a,b),adj in E.items():
        count=sum(vis[k] for k in adj)
        if count:
            ax.plot(vv[[a,b],0],vv[[a,b],1],color=INK,
                    lw=2.1 if count==1 else 1.05,zorder=5,
                    solid_capstyle='round')
    if vis[0]:
        c=vv[F[0],:2].mean(axis=0)
        if label_p:
            ax.text(*c,'P',ha='center',va='center',fontweight='bold',
                    fontsize=19,color='#75501f',zorder=8)
        if labels:
            for i,lab in LABELS.items():
                pt=vv[i,:2]
                # Place corner letters slightly inside the highlighted face.
                t=pt*.83+c*.17
                ax.plot(*pt,'o',ms=3.1,color=GOLD,zorder=7)
                ax.text(*t,lab,ha='center',va='center',fontsize=11,
                        color='#73501e',fontweight='bold',zorder=8)
    return vv,vis


def title_block(fig,title,subtitle,subtitle_y=.916):
    fig.text(.055,.959,title,fontsize=27,fontweight='bold',va='top')
    fig.text(.055,subtitle_y,subtitle,fontsize=13.5,color=MUTED,va='top')


def panel_caption(ax,title,description):
    ax.text(0,1.09,title,transform=ax.transAxes,fontsize=17.5,fontweight='bold')
    ax.text(0,1.025,description,transform=ax.transAxes,fontsize=11.4,color=MUTED)


def construction():
    fig,axs=plt.subplots(2,2,figsize=(12,11.3),dpi=230)
    fig.subplots_adjust(left=.06,right=.96,top=.83,bottom=.075,wspace=.12,hspace=.30)
    title_block(fig,'BUILD THE JOINED PLANES','Face-on dodecahedron  ·  Parallel projection  ·  Six pentagonal faces visible')
    central=V[F[0],:2]
    outer_a=central*PHI
    ang=np.arctan2(central[:,1],central[:,0])
    outer_b=np.c_[np.cos(ang+np.pi/5),np.sin(ang+np.pi/5)]*OUTER
    for ax in axs.flat: setup(ax,1.98)
    ax=axs[0,0]
    panel_caption(ax,'1  Place the front face','Five corners; one shared center.')
    ax.add_patch(Circle((0,0),R,fill=False,edgecolor=GUIDE,lw=1,ls=(0,(4,4))))
    ax.add_patch(Polygon(central,facecolor='#f3dfb3',edgecolor=INK,lw=1.6))
    ax.plot(0,0,'+',color=MUTED,ms=8,mew=1)
    ax.text(.10,.09,'O',color=MUTED,fontsize=11)
    for pt in central: ax.plot(*pt,'o',color=TEAL,ms=6)
    a=central[2]
    ax.plot([0,a[0]],[0,a[1]],color=GUIDE,lw=1)
    ax.text(a[0]*.45+.05,a[1]*.45,'r',fontsize=12,color=MUTED)
    ax=axs[0,1]
    panel_caption(ax,'2  Extend five rays','Outer circle radius ≈ 1.6 × r.')
    ax.add_patch(Circle((0,0),OUTER,fill=False,edgecolor=GUIDE,lw=1.1))
    ax.add_patch(Circle((0,0),R,fill=False,edgecolor=GUIDE,lw=.65,ls=(0,(3,4))))
    ax.add_patch(Polygon(central,facecolor='#f3dfb3',edgecolor=INK,lw=1.5))
    for p,q in zip(central,outer_a):
        ax.plot([0,q[0]],[0,q[1]],color=GUIDE,lw=.9,ls=(0,(4,3)))
        ax.plot([p[0],q[0]],[p[1],q[1]],color=TEAL,lw=1.7)
        ax.plot(*q,'o',color=TEAL,ms=6)
    ax.plot(0,0,'+',color=MUTED,ms=7)
    ax=axs[1,0]
    panel_caption(ax,'3  Complete the outer rim','Gold dots sit halfway around each arc.')
    ax.add_patch(Circle((0,0),OUTER,fill=False,edgecolor=GUIDE,lw=.9))
    rim=np.empty((10,2));rim[0::2]=outer_a;rim[1::2]=outer_b
    ax.add_patch(Polygon(rim,fill=False,edgecolor=INK,lw=2.1))
    ax.add_patch(Polygon(central,facecolor='#f3dfb3',edgecolor=INK,lw=1.4))
    for p,q in zip(central,outer_a):
        ax.plot([p[0],q[0]],[p[1],q[1]],color=INK,lw=1.4)
    ax.scatter(outer_a[:,0],outer_a[:,1],c=TEAL,s=39,zorder=8)
    ax.scatter(outer_b[:,0],outer_b[:,1],c=GOLD,s=39,zorder=8)
    ax=axs[1,1]
    panel_caption(ax,'4  Read the solid','One broad face; five faces turning away.')
    side_cols=['#e3e3db','#d6e5df','#e1e7eb','#d5dedf','#e8e1d8']
    hatches=['//','\\\\','..','','//']
    visible=[i for i,n in enumerate(N) if n[2]>1e-7]
    si=0
    for fi in visible:
        col='#efd199' if fi==0 else side_cols[si%5]
        hatch='' if fi==0 else hatches[si%5]
        ax.add_patch(Polygon(V[F[fi],:2],facecolor=col,edgecolor='#a2adae',
                             linewidth=.4,hatch=hatch,zorder=3))
        if fi!=0:si+=1
    for (a,b),adj in E.items():
        count=sum(N[k,2]>1e-7 for k in adj)
        if count:
            ax.plot(V[[a,b],0],V[[a,b],1],color=INK,lw=2.4 if count==1 else 1.25,zorder=5)
    ax.text(0,0,'P',ha='center',va='center',fontsize=24,fontweight='bold',color='#73501e')
    fig.text(.06,.025,'Grey = construction     Teal = outward joints     Gold = intervening rim corners',
             color=MUTED,fontsize=11.7)
    fig.savefig(OUT/'01-construction.png',dpi=230)
    plt.close(fig)


def turn_tip():
    fig,axs=plt.subplots(2,2,figsize=(12,11.3),dpi=230)
    fig.subplots_adjust(left=.06,right=.96,top=.83,bottom=.07,wspace=.14,hspace=.32)
    title_block(fig,'TURN ONE CONNECTED VOLUME','Parallel projection: orientation only  ·  P marks the same face throughout')
    specs=[(0,0,'Face-on','P faces you directly.'),
           (30,0,'Turn 30°','P narrows; its neighbors turn with it.'),
           (0,35,'Tip 35°','P compresses vertically and shifts down.'),
           (30,25,'Turn 30° + tip 25°','Shared corners move together.')]
    for ax,(yaw,pitch,head,sub) in zip(axs.flat,specs):
        setup(ax,2.0);panel_caption(ax,head,sub)
        draw_solid(ax,yaw,pitch,labels=True,hidden=False)
    fig.text(.06,.025,'Heavy line = outer silhouette     Fine line = shared edge     A–E = the same five corners',
             color=MUTED,fontsize=11.6)
    fig.savefig(OUT/'02-turn-and-tip.png',dpi=230)
    plt.close(fig)


def one_face():
    fig,axs=plt.subplots(1,3,figsize=(15,6.4),dpi=230)
    fig.subplots_adjust(left=.035,right=.975,top=.74,bottom=.19,wspace=.12)
    title_block(fig,'WATCH THE PLANE CHANGE SHAPE','Same pentagon, same size, same marks  ·  Parallel projection',subtitle_y=.86)
    # Front-facing face centered at the origin so the comparison isolates shape.
    vv=V[F[0]].copy();vv[:,2]=0
    # Guides are valid local line segments inside the pentagon.
    marks=[np.array([[-.69,.19,0],[.69,.19,0]]),
           np.array([[0,-.88,0],[0,.70,0]])]
    dot=np.array([.30,-.13,0])
    specs=[(0,0,'Facing you','Full width · full height'),
           (60,0,'Turn 60°','Half the width · same height'),
           (0,60,'Tip 60°','Same width · half the height')]
    for ax,(yaw,pitch,head,sub) in zip(axs,specs):
        setup(ax,1.44);rot=rotation(yaw,pitch);v=vv@rot.T
        panel_caption(ax,head,sub)
        # Faint original boundary makes dimension-specific compression visible.
        ax.add_patch(Polygon(vv[:,:2],fill=False,edgecolor=GUIDE,lw=1,ls=(0,(4,4))))
        ax.add_patch(Polygon(v[:,:2],facecolor='#efd199',edgecolor=INK,lw=1.8))
        for line in marks:
            q=line@rot.T
            ax.plot(q[:,0],q[:,1],color=TEAL,lw=1.6,ls=(0,(4,3)))
        d=dot@rot.T
        ax.plot(d[0],d[1],'o',ms=7,color=GOLD)
        for j,p in enumerate(v):
            off=p[:2]/max(np.linalg.norm(p[:2]),.001)*.13
            ax.plot(p[0],p[1],'o',ms=4,color=INK)
            ax.text(*(p[:2]+off),chr(65+j),ha='center',va='center',fontsize=13,fontweight='bold')
    fig.text(.055,.08,'Turning compresses distances in a direction. Every guide and landmark follows the same plane.',
             fontsize=14,fontweight='bold')
    fig.text(.055,.035,'Grey dashed outline = original face-on shape. The 60° examples show an exact 1/2 compression.',
             fontsize=12,color=MUTED)
    fig.savefig(OUT/'03-one-face.png',dpi=230)
    plt.close(fig)


def animation():
    fig,ax=plt.subplots(figsize=(8,8),dpi=100)
    fig.subplots_adjust(left=.05,right=.95,top=.84,bottom=.1)
    fig.text(.06,.952,'FOLLOW ONE FACE',fontsize=23,fontweight='bold',va='top')
    fig.text(.06,.897,'The solid turns; every joint stays connected.',fontsize=13,color=MUTED)
    fig.text(.06,.037,'Parallel projection  ·  P is always the same pentagon',fontsize=11.5,color=MUTED)
    status=fig.text(.5,.83,'',ha='center',fontsize=12,color=MUTED)
    # Start at face-on, yaw both ways, return, tip both ways, return.
    poses=[(0,0,800)]
    for start,end in [(0,65),(65,-65),(-65,0)]:
        for yaw in np.linspace(start,end,max(2,round(abs(end-start)/3.25)))[1:]:
            poses.append((float(yaw),0,45))
        poses.append((float(end),0,350))
    for start,end in [(0,50),(50,-40),(-40,0)]:
        for pitch in np.linspace(start,end,max(2,round(abs(end-start)/3.25)))[1:]:
            poses.append((0,float(pitch),45))
        poses.append((0,float(end),350))
    frames=[];durations=[]
    for yaw,pitch,duration in poses:
        ax.clear();setup(ax,2.05)
        draw_solid(ax,yaw,pitch,labels=True,hidden=False)
        status.set_text(f'Turn {yaw:+.0f}°    |    Tip {pitch:+.0f}°')
        fig.canvas.draw()
        rgba=np.asarray(fig.canvas.buffer_rgba())
        frame=Image.fromarray(rgba[:,:,:3].copy())
        frames.append(frame);durations.append(duration)
    frames[0].save(OUT/'04-rotation.gif',save_all=True,append_images=frames[1:],
                   duration=durations,loop=0,optimize=True,disposal=2)
    plt.close(fig)
    return Image.open(OUT/'04-rotation.gif').n_frames


def verification():
    lengths=np.array([np.linalg.norm(V[a]-V[b]) for a,b in E])
    plane_error=max(float(np.max(np.abs((V[f]-V[f][0])@N[k]))) for k,f in enumerate(F))
    assert len(V)==20 and len(E)==30 and len(F)==12
    assert all(len(f)==5 for f in F)
    assert all(len(adj)==2 for adj in E.values())
    assert lengths.max()-lengths.min()<1e-8
    assert plane_error<1e-8
    assert all(sum(i in f for f in F)==3 for i in range(20))
    # Projected face-on outline is a decagon with radius phi*front-face radius.
    rim=ConvexHull(V[:,:2]).vertices
    assert len(rim)==10
    assert np.max(np.abs(np.linalg.norm(V[rim,:2],axis=1)-OUTER))<1e-8
    return dict(vertices=20,edges=30,faces=12,vertices_per_face=5,
                faces_per_vertex=3,edge_length=float(lengths.mean()),
                edge_length_spread=float(np.ptp(lengths)),
                maximum_face_coplanarity_error=plane_error,
                front_face_circumradius=R,outline_radius=OUTER,
                outline_to_front_radius_ratio=float(PHI),
                face_on_visible_faces=int(np.sum(N[:,2]>1e-7)),
                projection='orthographic / parallel',
                face_labels={str(k):v for k,v in LABELS.items()},
                source_coordinates='(±1,±1,±1), (0,±1/φ,±φ), (±1/φ,±φ,0), (±φ,0,±1/φ)',
                warning='A head is not anatomically a regular dodecahedron. These studies isolate connected planes and foreshortening.')


if __name__=='__main__':
    data=verification()
    construction();print('01-construction.png ready',flush=True)
    turn_tip();print('02-turn-and-tip.png ready',flush=True)
    one_face();print('03-one-face.png ready',flush=True)
    data['gif_frames']=animation();print('04-rotation.gif ready',flush=True)
    data['files']={p.name:{'bytes':p.stat().st_size,'pixels':list(Image.open(p).size)}
                   for p in OUT.iterdir() if p.suffix.lower() in ('.png','.gif')}
    (OUT/'metadata.json').write_text(json.dumps(data,indent=2))
    print(json.dumps(data,indent=2),flush=True)
