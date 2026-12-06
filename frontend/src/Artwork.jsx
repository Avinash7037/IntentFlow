import React, { useEffect, useRef } from 'react';
export default function Artwork() {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    const draw = () => {
      const w = el.clientWidth,
        h = el.clientHeight,
        scale = Math.min(devicePixelRatio, 2);
      el.width = w * scale;
      el.height = h * scale;
      const c = el.getContext('2d');
      c.scale(scale, scale);
      const size = Math.min(w / 3.9, h / 2.55);
      const point = (t, s) => {
        // A folded toroidal ribbon, projected orthographically onto the workspace.
        const r = 1 + 0.28 * Math.cos(3 * t + 0.7) + 0.27 * Math.cos(s),
          x = r * Math.cos(t),
          y = r * Math.sin(t),
          z = 0.48 * Math.sin(3 * t + 0.7) + 0.3 * Math.sin(s);
        return [
          w * 0.53 + size * (x * 0.85 - y * 0.49),
          h * 0.51 + size * (x * 0.27 + y * 0.43 - z * 0.91),
        ];
      };
      for (let j = 0; j < 45; j++) {
        const s = (j / 45) * Math.PI * 2;
        c.beginPath();
        for (let n = 0; n <= 240; n++) {
          const p = point((n / 240) * Math.PI * 2, s);
          n ? c.lineTo(...p) : c.moveTo(...p);
        }
        c.lineWidth = 0.7;
        c.strokeStyle =
          'rgba(255,' +
          (112 + Math.round((55 * (Math.cos(s) + 1)) / 2)) +
          ',66,' +
          (0.54 + 0.23 * Math.cos(s)) +
          ')';
        c.stroke();
      }
      for (let j = 0; j < 92; j++) {
        c.beginPath();
        for (let n = 0; n <= 40; n++) {
          const p = point((j / 92) * Math.PI * 2, (n / 40) * Math.PI * 2);
          n ? c.lineTo(...p) : c.moveTo(...p);
        }
        c.strokeStyle = 'rgba(242,124,66,.26)';
        c.lineWidth = 0.6;
        c.stroke();
      }
    };
    const obs = new ResizeObserver(draw);
    obs.observe(el);
    draw();
    return () => obs.disconnect();
  }, []);
  return <canvas aria-hidden="true" ref={ref} className="sculpture" />;
}
