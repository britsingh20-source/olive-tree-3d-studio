"""Convert the extracted vijaykumar bedroom wardrobe SKP JSON into dist/vijaykumar-bedroom/exact-layout.js.

World axes (metres): X = source x - (min x + 60 in), Y = height, Z = min y - source y.
So the wardrobe front lies on Z = 0 and faces +Z; the back is at -20 in.

Usage: python3 scripts/prepare-vijaykumar-bedroom-layout.py customers/vijaykumar-bedroom/source-geometry.json dist/vijaykumar-bedroom/exact-layout.js
"""
import json
import sys

I = 0.0254


def main(src, out):
    d = json.load(open(src))
    V = d["vertices"]
    x0, y0 = [min(v[i] for v in V.values()) for i in (0, 1)]

    def conv(p):
        return [round((p[0] - x0 - 60) * I, 6), round(p[2] * I, 6), round((y0 - p[1]) * I, 6)]

    faces = []
    for f in d["faces"]:
        nx, ny, nz = f["normal"]
        faces.append({"id": f["id"], "color": f["color"], "normal": [round(nx, 6), round(nz, 6), round(-ny, 6)],
                      "points": [[conv(V[str(v)]) for v in loop] for loop in f["loops"]]})
    pts = [p for f in faces for l in f["points"] for p in l]
    size = [round(max(p[i] for p in pts) - min(p[i] for p in pts), 6) for i in range(3)]
    layout = {"source": d["source"], "sha256": d["sha256"], "size": size, "sourceFaces": faces}
    with open(out, "w") as fh:
        fh.write("export const exactLayout=" + json.dumps(layout, separators=(",", ":")) + ";\n")
    print(len(faces), "faces", size)


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
