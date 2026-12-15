export function getMediaFragmentShader(imageFit: 'cover' | 'contain') {
  if (imageFit === 'contain') {
    return `
      precision highp float;

      uniform sampler2D tMap;
      uniform vec2 uImageSizes;
      uniform vec2 uPlaneSizes;
      varying vec2 vUv;

      vec2 containUv(vec2 uv, vec2 planeSize, vec2 imageSize) {
        float planeRatio = planeSize.x / planeSize.y;
        float imageRatio = imageSize.x / imageSize.y;
        vec2 ratio = vec2(1.0);

        if (planeRatio > imageRatio) {
          ratio.x = imageRatio / planeRatio;
        } else {
          ratio.y = planeRatio / imageRatio;
        }

        vec2 offset = (1.0 - ratio) * 0.5;

        if (
          uv.x < offset.x ||
          uv.x > offset.x + ratio.x ||
          uv.y < offset.y ||
          uv.y > offset.y + ratio.y
        ) {
          discard;
        }

        return (uv - offset) / ratio;
      }

      void main() {
        vec2 uv = containUv(vUv, uPlaneSizes, uImageSizes);
        vec4 color = texture2D(tMap, uv);
        gl_FragColor = color;
      }
    `;
  }

  return `
    precision highp float;

    uniform sampler2D tMap;
    uniform vec2 uImageSizes;
    uniform vec2 uPlaneSizes;
    varying vec2 vUv;

    vec2 coverUv(vec2 uv, vec2 planeSize, vec2 imageSize) {
      float planeRatio = planeSize.x / planeSize.y;
      float imageRatio = imageSize.x / imageSize.y;
      vec2 ratio = vec2(1.0);

      if (planeRatio > imageRatio) {
        ratio.y = imageRatio / planeRatio;
      } else {
        ratio.x = planeRatio / imageRatio;
      }

      return vec2(
        uv.x * ratio.x + (1.0 - ratio.x) * 0.5,
        uv.y * ratio.y + (1.0 - ratio.y) * 0.5
      );
    }

    void main() {
      vec2 uv = coverUv(vUv, uPlaneSizes, uImageSizes);
      vec4 color = texture2D(tMap, uv);
      gl_FragColor = color;
    }
  `;
}
