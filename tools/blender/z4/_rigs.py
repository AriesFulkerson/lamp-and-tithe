import sys; sys.path.insert(0, r'tools/blender')
from kit import *
start('x',4)
for r in ('organist','cantor','bellringer','husk'): rig_human(r)
