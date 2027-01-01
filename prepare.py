"""Blender -b -Y Z-Anatomy/Startup.blend --python prepare.py"""
import bpy, bmesh, re, os, math
from mathutils import Vector
from pathlib import Path

out = Path.cwd()/'public'
out.mkdir(exist_ok=True)
parts=[]
skin=bmesh.new()
bones={}
graph=bpy.context.evaluated_depsgraph_get()
def generate(name,group,bm,smooth=0):
    if not bm.faces: return
    me=bpy.data.meshes.new(name)
    bm.to_mesh(me)
    obj=bpy.data.objects.new('Atlas '+name,me)
    bpy.context.scene.collection.objects.link(obj)
    if smooth:
        mod=obj.modifiers.new('Smooth','SUBSURF')
        mod.levels=smooth
        graph.update()
        obj.data=bpy.data.meshes.new_from_object(obj.evaluated_get(graph))
        obj.modifiers.clear()
    b=bmesh.new()
    b.from_mesh(obj.data)
    if max(v.co.z for v in b.verts)>.218:
        cut=bmesh.ops.bisect_plane(b,geom=list(b.faces)+list(b.edges)+list(b.verts),dist=.000001,
          plane_co=(0,0,.218),plane_no=(0,0,1),clear_outer=True)
        edges=[e for e in cut['geom_cut'] if isinstance(e,bmesh.types.BMEdge) and e.is_boundary]
        if edges: bmesh.ops.holes_fill(b,edges=edges)
    if not b.faces:
        bpy.data.objects.remove(obj,do_unlink=True)
        return
    for face in b.faces:
        face.smooth=not all(v.co.z>.21798 for v in face.verts)
        face.material_index=0
    for v in b.verts:
        v.co=(v.co-Vector((.075,.045,.072)))*10
    b.to_mesh(obj.data)
    obj['title']=name
    obj['layer']=group
    obj.data.update()
    parts.append(obj)
    print('PART',name,group,len(b.verts),[(round(min(v.co[i] for v in b.verts),3),round(max(v.co[i] for v in b.verts),3)) for i in range(3)],flush=True)

for o in list(bpy.data.objects):
    if not o.name.endswith('.l') or o.type not in ('MESH','CURVE') or not o.material_slots:continue
    name=o.name[:-2]
    mats=[s.material.name if s.material else '-' for s in o.material_slots]
    if o.matrix_world.translation.z-o.dimensions.z*.5>.205 and name not in ['Anterior region of leg','Posterior region of leg','Tibial nerve']:continue
    mat=mats[0]
    if mat.startswith('Skin'):layer='skin'
    elif mat.startswith('Bone'):layer='bone'
    elif mat=='Ligament' and re.search('talofibular|calcaneofibular|tibio|talocalcaneal|talonavicular|plantar calcaneonavicular',name,re.I):layer='ligament'
    elif mat=='Nail':layer='nail'
    elif 'Tendon' in mats:layer='muscle'
    elif re.match('(Anterior tibial artery|Posterior tibial artery|Great saphenous vein|Small saphenous vein|Tibial nerve|Deep fibular nerve|Superficial fibular nerve|Sural nerve|Saphenous nerve|Fibular artery|Dorsalis pedis artery)$',name):
        layer='nerve' if 'nerve' in name else 'vessel'
    else:continue
    bm=bmesh.new()
    if layer=='skin':
        bm.from_mesh(o.data)
    elif o.type=='CURVE':
        bm.from_mesh(bpy.data.meshes.new_from_object(o.evaluated_get(graph)))
    else:
        bm.from_object(o,graph)
    bm.transform(o.matrix_world)
    if o.matrix_world.determinant()<0:
        bmesh.ops.reverse_faces(bm,faces=list(bm.faces))
        bm.normal_update()
    if not bm.faces: continue
    if layer=='skin':
        tmp=bpy.data.meshes.new('tmp')
        bm.to_mesh(tmp)
        skin.from_mesh(tmp)
        continue
    if layer=='bone':
        bones[name]=[v.co.copy() for v in bm.verts]
        generate(name,layer,bm,2)
        # A separate overlay preserves closed bone geometry in projection mode.
        bmesh.ops.delete(bm,geom=[f for f in bm.faces if mats[f.material_index]!='Cartilage'],context='FACES')
        bm.normal_update()
        for v in bm.verts:v.co+=v.normal*.00048
        generate(name+' cartilage','cartilage',bm,1)
    elif layer=='muscle':
        for what in ('tendon','muscle'):
            piece=bm.copy()
            bmesh.ops.delete(piece,geom=[f for f in piece.faces if (mats[f.material_index]=='Tendon')!=(what=='tendon')],context='FACES')
            generate(name,what,piece,1)
    else:generate(name,layer,bm,1 if layer=='ligament' else 0)

bmesh.ops.remove_doubles(skin,verts=list(skin.verts),dist=.00008)
generate('Skin','skin',skin,2)

# Approximate the capsular envelope from a band around the joint surfaces.
points=[v for name in ['Tibia','Talus','Fibula'] for v in bones[name] if .056<v.z<.088 and .020<v.y<.075]
caps=bmesh.new()
center=sum(points,Vector())/len(points)
for v in points: caps.verts.new(center+(v-center)*1.045)
res=bmesh.ops.convex_hull(caps,input=list(caps.verts))
bmesh.ops.delete(caps,geom=[v for v in caps.verts if not v.link_faces],context='VERTS')
generate('Joint capsule','capsule',caps,2)

scene=bpy.data.scenes.new('Left ankle')
bpy.context.window.scene=scene
for obj in parts:
    scene.collection.objects.link(obj)
    obj.select_set(True)
scene.unit_settings.scale_length=.1
bpy.ops.export_scene.gltf(filepath=str(out/'ankle.glb'),use_selection=True,export_extras=True,export_materials='NONE',export_texcoords=False)
bpy.data.libraries.write(str(out.parent/'ankle.blend'),{scene},compress=True)
