"""Rebuild the Hall and/or the fitted West Walk. No campus-wide export."""

import argparse
from hashlib import sha256
import os
from pathlib import Path
import re
import shutil
import subprocess

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / 'assets'
RUNTIME = ASSETS / 'models/runtime/architecture'


def rebuild(blender, model):
    subprocess.run([blender, '--background', '--factory-startup', '--python-exit-code', '1',
                    '--python', str(ROOT / 'scripts' / f'build_{model}.py')], cwd=ROOT, check=True)
    stamp(ASSETS / 'schools/first-court.json', model + '.glb')
    if model == 'great_hall':
        stamp(ROOT / 'js/HallLighting.js', 'refectory.png')
        stamp(ROOT / 'js/LightingManager.js', 'HallLighting.js', ROOT / 'js')


def stamp(source, name, folder=RUNTIME):
    data = (folder / name).read_bytes()
    digest = sha256(data).hexdigest()[:12]
    text = source.read_text()
    updated, references = re.subn(re.escape('/' + name + '?v=') + r'[0-9a-f]+',
                                  '/' + name + '?v=' + digest, text)
    if not references:
        raise RuntimeError(f'Missing versioned reference to {name} in {source}')
    if updated != text:
        source.write_text(updated)
    print(f'{name}  {len(data)} bytes  {digest}  {references} references')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('models', nargs='*', choices=['great_hall', 'library_court'])
    parser.add_argument('--blender', default=os.getenv('BLENDER') or shutil.which('blender') or
                        '/Applications/Blender.app/Contents/MacOS/Blender')
    args = parser.parse_args()
    for selected in args.models or ['great_hall', 'library_court']:
        rebuild(args.blender, selected)
