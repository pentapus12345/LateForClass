"""Resize embedded GLB textures with macOS sips or recompress PNG data losslessly."""

import argparse
import json
import struct
import subprocess
import tempfile
import zlib
from pathlib import Path


GLB_MAGIC = 0x46546C67
JSON_CHUNK = 0x4E4F534A
BINARY_CHUNK = 0x004E4942
FORMATS = {'image/jpeg': 'jpg', 'image/png': 'png'}


def pad(data, value=b'\0'):
    return data + value * (-len(data) % 4)


def recompress_png(data):
    signature = b'\x89PNG\r\n\x1a\n'
    if not data.startswith(signature):
        raise ValueError('Invalid embedded PNG signature.')
    before, payload, after = [], [], []
    offset = len(signature)
    while offset < len(data):
        size, kind = struct.unpack_from('>I4s', data, offset)
        end = offset + size + 12
        if end > len(data):
            raise ValueError('Truncated embedded PNG chunk.')
        if kind == b'IDAT':
            if after:
                raise ValueError('Expected consecutive PNG IDAT chunks.')
            payload.append(data[offset + 8:end - 4])
        else:
            (after if payload else before).append(data[offset:end])
        offset = end
    if not payload:
        raise ValueError('Missing embedded PNG image data.')

    # Re-encode the existing filtered scanlines. Retain every metadata chunk,
    # including color and gamma information that can affect browser decoding.
    compressed = zlib.compress(zlib.decompress(b''.join(payload)), level=9)
    chunk = b'IDAT' + compressed
    packed = b''.join([
        signature, *before, struct.pack('>I', len(compressed)), chunk,
        struct.pack('>I', zlib.crc32(chunk)), *after
    ])
    return packed if len(packed) < len(data) else data


def optimize(source, destination, max_edge, lossless_png=False):
    if source.resolve() == destination.resolve():
        raise ValueError('Choose a separate output path for the runtime copy.')
    with source.open('rb') as original, tempfile.TemporaryDirectory() as temporary:
        magic, version, length, json_size, chunk_type = struct.unpack('<5I', original.read(20))
        if (magic, version, chunk_type) != (GLB_MAGIC, 2, JSON_CHUNK) or length != source.stat().st_size:
            raise ValueError('Expected a GLB 2.0 file with a JSON chunk.')
        model = json.loads(original.read(json_size))
        if 'EXT_meshopt_compression' in model.get('extensionsUsed', []):
            raise ValueError('Export an uncompressed GLB before resizing textures.')
        binary_size, chunk_type = struct.unpack('<2I', original.read(8))
        binary_start = original.tell()
        if chunk_type != BINARY_CHUNK or binary_start + binary_size != length:
            raise ValueError('Expected a single embedded BIN chunk.')
        buffers = model['buffers']
        if len(buffers) != 1 or 'uri' in buffers[0]:
            raise ValueError('Expected one embedded buffer.')
        if any('bufferView' not in image or image.get('mimeType') not in FORMATS for image in model.get('images', [])):
            raise ValueError('Only embedded PNG and JPEG images are supported.')

        image_formats = {image['bufferView']: FORMATS[image['mimeType']] for image in model.get('images', [])}
        output = bytearray()
        for index, view in enumerate(model['bufferViews']):
            offset, size = view.get('byteOffset', 0), view['byteLength']
            if view['buffer'] != 0 or offset < 0 or offset + size > binary_size:
                raise ValueError('Invalid view into the embedded buffer.')
            original.seek(binary_start + offset)
            chunk = original.read(size)
            if lossless_png and image_formats.get(index) == 'png':
                chunk = recompress_png(chunk)
            elif not lossless_png and index in image_formats:
                extension = image_formats[index]
                image = Path(temporary) / f'source.{extension}'
                resized = Path(temporary) / f'resized.{extension}'
                image.write_bytes(chunk)
                subprocess.run(['sips', '-Z', str(max_edge), str(image), '--out', str(resized)],
                               check=True, stdout=subprocess.DEVNULL)
                chunk = resized.read_bytes()
            view['byteOffset'] = len(output)
            view['byteLength'] = len(chunk)
            output.extend(pad(chunk))

    buffers[0]['byteLength'] = len(output)
    manifest = pad(json.dumps(model, separators=(',', ':')).encode(), b' ')
    destination.parent.mkdir(parents=True, exist_ok=True)
    with destination.open('wb') as result:
        result.write(struct.pack('<5I', GLB_MAGIC, 2, 28 + len(manifest) + len(output), len(manifest), JSON_CHUNK))
        result.write(manifest)
        result.write(struct.pack('<2I', len(output), BINARY_CHUNK))
        result.write(output)
    print(f'{source.stat().st_size:,} → {destination.stat().st_size:,} bytes')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source', type=Path)
    parser.add_argument('destination', type=Path)
    encoding = parser.add_mutually_exclusive_group()
    encoding.add_argument('--max-edge', type=int, default=1024)
    encoding.add_argument('--lossless-png', action='store_true', help='Recompress embedded PNGs at their existing resolution.')
    args = parser.parse_args()
    if args.max_edge < 1:
        parser.error('--max-edge must be positive')
    optimize(args.source, args.destination, args.max_edge, args.lossless_png)


if __name__ == '__main__':
    main()
