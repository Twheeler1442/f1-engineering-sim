#!/bin/sh
# Builds the single-file app from src/.
# usage: ./build.sh [three-base] [out]
#   three-base: where three.js r128 lives, ending in "/" (default: jsDelivr CDN).
#               Use "vendor/three-r128/" for an offline build.
#   out:        output file (default: index.html)
set -e
cd "$(dirname "$0")"
B="${1:-https://cdn.jsdelivr.net/npm/three@0.128.0/}"
OUT="${2:-index.html}"
{
cat src/head.html
printf '<script src="%sbuild/three.min.js"></script>\n' "$B"
for f in libs/fflate.min.js loaders/EXRLoader.js shaders/BokehShader.js shaders/CopyShader.js shaders/SSAOShader.js math/SimplexNoise.js postprocessing/EffectComposer.js postprocessing/ShaderPass.js postprocessing/SSAOPass.js postprocessing/BokehPass.js shaders/LuminosityHighPassShader.js postprocessing/UnrealBloomPass.js shaders/SMAAShader.js postprocessing/SMAAPass.js environments/RoomEnvironment.js geometries/RoundedBoxGeometry.js geometries/DecalGeometry.js; do
  printf '<script src="%sexamples/js/%s"></script>\n' "$B" "$f"
done
for s in tracks hdri core audio ui3d ui; do printf '<script>\n'; cat "src/$s.js"; printf '</script>\n'; done
printf '</body>\n</html>\n'
} > "$OUT"
echo "wrote $OUT"
