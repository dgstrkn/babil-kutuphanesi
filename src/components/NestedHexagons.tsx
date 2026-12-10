/**
 * Concentric nested hexagons emblem evoking libraryofbabel.info/img/hex802.png
 */
export function NestedHexagons() {
  const cx = 100;
  const cy = 87;
  const radii = [78, 62, 46, 30, 14];

  const getPoints = (r: number) => {
    const pts: string[] = [];
    for (let i = 0; i < 6; i++) {
      const angle = (Math.PI / 3) * i - Math.PI / 2;
      const x = (cx + r * Math.cos(angle)).toFixed(2);
      const y = (cy + r * Math.sin(angle)).toFixed(2);
      pts.push(`${x},${y}`);
    }
    return pts.join(' ');
  };

  const outerPts = Array.from({ length: 6 }, (_, i) => {
    const angle = (Math.PI / 3) * i - Math.PI / 2;
    return {
      x: cx + radii[0] * Math.cos(angle),
      y: cy + radii[0] * Math.sin(angle),
    };
  });

  const innerPts = Array.from({ length: 6 }, (_, i) => {
    const angle = (Math.PI / 3) * i - Math.PI / 2;
    return {
      x: cx + radii[radii.length - 1] * Math.cos(angle),
      y: cy + radii[radii.length - 1] * Math.sin(angle),
    };
  });

  return (
    <svg
      width={180}
      height={156}
      viewBox="0 0 200 174"
      aria-label="İç İçe Altıgenler"
      style={{ display: 'block', margin: '0 auto' }}
    >
      {radii.map((r) => (
        <polygon
          key={r}
          points={getPoints(r)}
          fill="none"
          stroke="#222222"
          strokeWidth="1.2"
        />
      ))}
      {outerPts.map((pt, idx) => (
        <line
          key={idx}
          x1={pt.x.toFixed(2)}
          y1={pt.y.toFixed(2)}
          x2={innerPts[idx].x.toFixed(2)}
          y2={innerPts[idx].y.toFixed(2)}
          stroke="#222222"
          strokeWidth="0.9"
          opacity="0.55"
        />
      ))}
    </svg>
  );
}
