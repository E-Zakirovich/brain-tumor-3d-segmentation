// Turns a volume into a triangle surface (the "surface nets" method)

function blur(field, strides, sizes) {
  for (let axis = 0; axis < 3; axis++) {
    const step = strides[axis]
    const source = field.slice()
    for (let i = step; i < field.length - step; i++) {
      field[i] = (source[i - step] + 2 * source[i] + source[i + step]) / 4
    }
  }
  return field
}

// inside(i) says whether voxel i belongs to the object, sizes is [width, height, depth]
export function surface(inside, sizes) {
  const [width, height, depth] = sizes
  const strides = [1, width, width * height]
  const field = new Float32Array(width * height * depth)
  for (let i = 0; i < field.length; i++) field[i] = inside(i) ? 1 : 0
  blur(field, strides, sizes)

  const corners = Array.from({ length: 8 }, (_, c) => [c & 1, (c >> 1) & 1, (c >> 2) & 1])
  const offsets = corners.map(([x, y, z]) => x + y * strides[1] + z * strides[2])
  const edges = []
  for (let a = 0; a < 8; a++) for (const bit of [1, 2, 4]) if (!(a & bit)) edges.push([a, a | bit])

  const positions = []
  const vertexOf = new Int32Array(field.length).fill(-1)
  const values = new Float32Array(8)

  // one vertex in every cell that the surface passes through
  for (let z = 0; z < depth - 1; z++) {
    for (let y = 0; y < height - 1; y++) {
      for (let x = 0; x < width - 1; x++) {
        const cell = x + y * strides[1] + z * strides[2]
        let count = 0
        for (let c = 0; c < 8; c++) {
          values[c] = field[cell + offsets[c]] - 0.5
          if (values[c] > 0) count++
        }
        if (count === 0 || count === 8) continue

        const point = [0, 0, 0]
        let crossings = 0
        for (const [a, b] of edges) {
          if (values[a] > 0 === values[b] > 0) continue
          const t = values[a] / (values[a] - values[b])
          for (let k = 0; k < 3; k++) point[k] += corners[a][k] + t * (corners[b][k] - corners[a][k])
          crossings++
        }
        const [i, j, k] = [x + point[0] / crossings, y + point[1] / crossings, z + point[2] / crossings]
        vertexOf[cell] = positions.length / 3
        // screen axes: x = left/right, y = up, z = front
        positions.push(j - height / 2, k - depth / 2, width / 2 - i)
      }
    }
  }

  // join the vertices around every edge that crosses the surface
  const indices = []
  for (let z = 1; z < depth - 1; z++) {
    for (let y = 1; y < height - 1; y++) {
      for (let x = 1; x < width - 1; x++) {
        const cell = x + y * strides[1] + z * strides[2]
        const here = field[cell] > 0.5
        for (let axis = 0; axis < 3; axis++) {
          if (here === field[cell + strides[axis]] > 0.5) continue
          const u = strides[(axis + 1) % 3]
          const v = strides[(axis + 2) % 3]
          const [a, b, c, d] = [cell - u - v, cell - v, cell, cell - u].map((n) => vertexOf[n])
          if (here) indices.push(a, c, b, a, d, c)
          else indices.push(a, b, c, a, c, d)
        }
      }
    }
  }

  return { positions: new Float32Array(positions), indices }
}
