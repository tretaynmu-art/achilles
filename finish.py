"""Open the exported library in a fresh Blender instance, save an editable project."""
import bpy
from pathlib import Path
from mathutils import Vector

scene=bpy.context.scene
pal={
    'bone':('Кости','efe3cf'), 'cartilage':('Хрящ','92d5ed'),
    'ligament':('Связки','ffd091'), 'skin':('Кожа','e6ac8a'),
    'nail':('Ногти','f4ceb5'), 'capsule':('Капсула (схема)','9db9dd'),
    'tendon':('Сухожилия','f4e3bf'), 'muscle':('Мышцы','c2544f'),
    'nerve':('Нервы','ffd160'), 'vessel':('Сосуды','ec555e')
}
objects=list(scene.objects)
assert len(objects)==130
for k,(name,hexcolor) in pal.items():
    group=bpy.data.collections.new(name)
    scene.collection.children.link(group)
    mat=bpy.data.materials.new(name)
    mat.diffuse_color=[(c/255)**2.2 for c in bytes.fromhex(hexcolor)]+[1]
    for obj in objects:
        if obj['layer']!=k:continue
        group.objects.link(obj)
        scene.collection.objects.unlink(obj)
        obj.data.materials.clear()
        obj.data.materials.append(mat)
        obj.select_set(False)
    group.hide_viewport=group.hide_render=k not in ('bone','cartilage','ligament')
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type!='VIEW_3D':continue
        space=area.spaces.active
        space.shading.color_type='MATERIAL'
        space.shading.show_cavity=True
        space.overlay.show_overlays=False
        space.region_3d.view_rotation=Vector((1.75,-.86,.7)).to_track_quat('Z','Y')
        space.region_3d.view_location=(.19,-.53,.21)
        space.region_3d.view_distance=4.5
        space.region_3d.view_perspective='ORTHO'
scene['credit']='Z-Anatomy / BodyParts3D - The Database Center for Life Science. Adaptation CC BY-SA 4.0; see SOURCES.md.'
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(Path.cwd()/'ankle.blend'),compress=True)
