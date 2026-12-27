# Clay Nib

The 3D clay version of Nib, kept for a future project. The meadow game does not use it.

- `nib.glb`: import this into Unity, Godot, Unreal or three.js. Separate named meshes sit under joints (`joint_head`, `joint_armL`, `joint_tail`, ...), so it can be posed and animated. About 105,000 triangles, colours stored in the mesh. The expressions `eyesHappy`, `mouthOpen`, `mouthChew` and the `berry` are included: hide the ones you are not using.
- `nib.blend`: the full quality model with its clay materials, for Blender 5.3 or later.
- `parts/`: transparent pictures of every piece, for 2D animation. `compare-with-drawn.html` shows them moving.
- `nib_clay.py`: the script that builds everything. Run `bash blender.sh nib_clay.py export=1` to rebuild the models, or without `export=1` to redraw `parts/`.

Known limits: it is not skinned (parts move as solid pieces), and in the `.glb` the edge of the belly patch is slightly fuzzy.
