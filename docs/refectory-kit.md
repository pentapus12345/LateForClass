# West Walk and Great Hall kit

## Build just the fitted group you changed

Run these from the checkout. The Python wrapper invokes Blender in the background, checks the exit code and stamps model and plan URLs with the first 12 digits of their SHA-256 hashes. The two targets are independent. With no target it builds both.

```sh
python3 scripts/build_refectory.py great_hall
python3 scripts/build_refectory.py library_court
node tests/movement/run-tests.js
node scripts/audit-school.cjs > /private/tmp/lfc-hall-audit.json
python3 -m http.server 8090 --bind 127.0.0.1
```

Tested with Blender 5.3.0 and its bundled NumPy, Python 3.12 and the checked-in Three.js r128 loader. Set `BLENDER` or pass `--blender` for an executable outside PATH or the default macOS installation. No add-ons or network access are needed. Preserve the source textures in `assets/models/architecture/textures` and the fitted wall source used by `architectural_finishes.py`. A player only downloads the runtime output.

Open [First Court](http://127.0.0.1:8090/?level=4&mode=explore) and [the shared checks](http://127.0.0.1:8090/tests/movement/). Check the sign from both approaches, press E at the Book Office, cross the open arch, and toggle V. Follow the aisle with the light, then against it. Look back through both SHORT WAY mouths and each balcony before accepting changes to the roofline or surround. For a shader-only edit the Hall build also refreshes the module URL. If deploying with immutable HTML script caching, update both LightingManager script versions after its source changes.

## Reference pieces

World dimensions are metres with Y up. The shared mesh writer takes Blender coordinates (x, −z, y). Keep one fitted group per owning area. The manifest holds the real platforms, opening edges, door leaves and collision bounds. Visual trim stays inside the timber envelope or grows outwards from an opening. Give the end grain to the breadboard and the face behind a jamb to one wall. Do not overlap two visible skins or add a collider for a bevel.

| Reference | Source and use |
| --- | --- |
| Long-grain oak | `refectory_kit.oak_materials` creates the 512 × 256 colour and non-colour tangent normal JPEGs with seed 802. The recessed oak roughness is 0.68 and cut moulding is 0.48. They share maps. `beam` places grain along the longest axis, offsets the cross-grain by member and cuts a transverse end. Its default 9 mm chamfer is capped at a third of either small dimension. |
| Entrance and office | `refectory_kit.surround` reads the existing wall aperture. Limestone, recessed oak and projecting studs mark the Hall. The existing office uses the narrow timber profile. Finish the opposite reveal once in `Finish.opening`. At the Hall the return walls already own that edge. |
| Bench and table | `plank_top` reads the same platform as the player, with two boards for benches and five for tables. The trestle feet and runner use the existing end and setting coordinates. Keep the corresponding occlusion footprints in `refectory_bake` in step with changes to spacing. |
| Hearth and high table | `high_table_screen` fits both sides of the existing crest. Keep the portraits and window lights clear. `great_hall_furnishings` supplies the section profiles for brass, wax, pewter and stoneware. The Hall builder sets roughness per material, including 0.58 iron, 0.32 brass, 0.53 wax and 0.93 linen. |
| Local light | `refectory_bake.bake_plan` packs the nonrepeating stone courses, floor contact and aisle in red, table contact in green and candle bounce in blue. Seed 317, 1024 × 1024 data PNG, +Z down. The Hall spans x 52–76 and z 27–44.5. Keep these extents and `HallLighting.js` in agreement. Candle centres come from the actual flame builders in the GLB extras. |

For example, the same surround is used twice in `scripts/build_library_court.py`. The side is the sign of the X normal. Set the last argument to choose the wider ceremonial or narrower office profile.

```python
surround(f, east_wall, -1, True)
surround(f, f.wall('Book Office passage wall'), 1, False)
```

To refit another existing straight X-normal doorway, replace the generic casing on that face with `custom_side` in the matching `opening` call, use that sign in `surround`, and stop any wall panelling at the outer jamb. Measure plaque and door swing clearance against the actual wall. Rebuild only its owning target. This preset is for floor-level, rectangular apertures.

## Runtime boundaries

The manifest selects the refectory finish on Library Gallery, Book Passage and Great Hall. World loads the module and plan alongside their models. LightingManager shares one plan per world and restores borrowed materials before Level clears local geometry. The ordinary flags, the SHORT WAY passage scene, other wings and the utility leaf retain their source materials. A missing plan or module leaves the geometry playable with the base lighting.

In r128, `onBeforeCompile` interposes on `project_vertex` and `tonemapping_fragment`. The scene uses linear output. The light pattern is fixed in school coordinates so the portal render targets see the same light as the main camera. This is a painted light response with local falloff and projected mullions. It does not calculate occlusion from moving people. Small, depth-tested additive points are batched under the candle group. No extra shadow map, scene pass, screen filter or installed texture decoder is required. Recheck the chunk names, output encoding, clipping and first-person images before changing Three.js revisions.

## Provenance

The added geometry, UVs, grain, normal, floor, textile variations and lighting are generated by the local scripts. The existing LateForClass crest, banners, portraits, figures and school materials retain their original sources. No outside models, stock character, reference photographs or new external textures were imported. For the pre-existing stone family see the [kit register](historic-asset-kit.md) and Rob Tuytel’s [Sandstone Blocks 05](https://polyhaven.com/a/sandstone_blocks_05) and [Cobblestone Floor 02](https://polyhaven.com/a/cobblestone_floor_02) under [CC0](https://polyhaven.com/license). The [existing asset register](historic-school-reference.md) still flags missing redistribution records for classroom furniture. That furniture is outside this kit.
