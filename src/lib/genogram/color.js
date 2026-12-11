function luminancia(hex) {
  const limpio = (hex || '#000000').replace('#', '');
  const canales = [0, 2, 4]
    .map((i) => parseInt(limpio.substr(i, 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)));
  return 0.2126 * canales[0] + 0.7152 * canales[1] + 0.0722 * canales[2];
}

export function contraste(colorA, colorB) {
  const a = luminancia(colorA);
  const b = luminancia(colorB);
  const alto = Math.max(a, b);
  const bajo = Math.min(a, b);
  return (alto + 0.05) / (bajo + 0.05);
}