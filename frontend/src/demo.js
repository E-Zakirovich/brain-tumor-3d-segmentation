// A synthetic "brain" so the viewer works without any patient data
export function makeDemoCase() {
  const [C, D, H, W] = [4, 96, 128, 128]
  const images = new Float32Array(C * D * H * W)
  const labels = new Uint8Array(D * H * W)

  for (let z = 0; z < D; z++) {
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const i = (z * H + y) * W + x
        const head = Math.hypot((x - 64) / 46, (y - 64) / 56, (z - 48) / 42)
        if (head > 1) continue

        const tumor = Math.hypot(x - 82, y - 52, z - 52)
        const label = tumor < 6 ? 1 : tumor < 11 ? 3 : tumor < 21 ? 2 : 0
        labels[i] = label

        const texture = Math.sin(x / 5) * Math.cos(y / 6) * Math.sin(z / 4 + 1)
        for (let c = 0; c < C; c++) {
          const bright = [[0, -1, -0.5, 0], [0, -1, -0.4, 2], [0, 0.6, 1.5, 0.8], [0, 0.2, 1.8, 1]][c][label]
          images[c * D * H * W + i] = (head > 0.88 ? 0.6 : texture * 0.5) + bright
        }
      }
    }
  }

  return { name: 'Demo case (synthetic)', images: { data: images, shape: [C, D, H, W] }, labels: { data: labels, shape: [D, H, W] } }
}
