# Runs a tool of Blender Skills (.claude/skills/blender-*, MIT, by EL4CTEO) where Blender comes from pip (`pip install bpy`) and there is no Blender program, as in the cloud.
# Haotian, Dec 28: use more open source tools. With Blender installed, as on the Mac, use their own runner instead: .claude/skills/blender-core/scripts/run_in_blender.py, same options
#   ~/bl/bin/python src/bskill.py --list
#   ~/bl/bin/python src/bskill.py --blend /tmp/boat.blend --tool qa_check -- --objects hull_gel --profile game
#   ~/bl/bin/python src/bskill.py --tool qa_check -- --help
import sys,os,glob,runpy
HERE=os.path.dirname(os.path.abspath(__file__))
T={os.path.basename(f)[:-3]:f for f in glob.glob(os.path.join(HERE,'../.claude/skills/blender-*/scripts/*.py')) if not os.path.basename(f).startswith('_') and os.path.basename(f) not in('run_in_blender.py','track_camera.py')}
a=sys.argv[1:];i=a.index('--') if '--' in a else len(a);own,rest=a[:i],a[i+1:]
if own==['--list']:sys.exit(print('\n'.join(sorted(T))))
def opt(n):return own[own.index(n)+1] if n in own and own.index(n)+1<len(own) else None
blend,tool=opt('--blend'),opt('--tool')
if tool not in T or len(own)!=2+2*('--blend' in own) or ('--blend' in own and not os.path.isfile(blend or '')):sys.exit('bskill: [--blend FILE] --tool NAME -- options of the tool; the names: --list')
import bpy      # first: bmesh and addon_utils can only be found once it is there
bpy.ops.wm.read_factory_settings(use_empty=True)
if blend:bpy.ops.wm.open_mainfile(filepath=os.path.abspath(blend))
f=os.path.abspath(T[tool]);sys.argv=[f,'--']+rest;sys.path.insert(0,os.path.dirname(f));runpy.run_path(f,run_name='__main__')
