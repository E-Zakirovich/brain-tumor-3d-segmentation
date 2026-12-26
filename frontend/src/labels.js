// Arrows that name each tumor part: an arrow head on the part, a 45 degree line, then a flat line to the name
const SVG = 'http://www.w3.org/2000/svg'

function element(name, attributes, parent) {
  const node = document.createElementNS(SVG, name)
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value)
  parent.appendChild(node)
  return node
}

// a point on the surface of the part; lean (-1 down, 0 middle, 1 up) keeps the arrows apart
export function anchorOf(positions, Vector3, lean) {
  if (!positions.length) return null
  const middle = new Vector3()
  const point = new Vector3()
  for (let i = 0; i < positions.length; i += 3) middle.add(point.fromArray(positions, i))
  middle.divideScalar(positions.length / 3)

  // aim most of the way from the middle to the highest or lowest point
  let low = middle.y
  let high = middle.y
  for (let i = 1; i < positions.length; i += 3) {
    low = Math.min(low, positions[i])
    high = Math.max(high, positions[i])
  }
  const target = middle.clone()
  target.y += lean * 0.6 * (lean > 0 ? high - middle.y : middle.y - low)

  const best = new Vector3().fromArray(positions, 0)
  for (let i = 3; i < positions.length; i += 3) {
    if (point.fromArray(positions, i).distanceToSquared(target) < best.distanceToSquared(target)) best.copy(point)
  }
  return best
}

export function makeLabels(holder, parts, onChoose) {
  const svg = element('svg', { class: 'callouts' }, holder)
  const items = parts.map(({ label, name, color, anchor }) => {
    const group = element('g', {}, svg)
    const line = element('polyline', { fill: 'none', stroke: color, 'stroke-width': 1.5 }, group)
    const head = element('path', { fill: color }, group)
    const text = element('text', { fill: color, 'data-label': label }, group)
    text.textContent = name
    text.addEventListener('click', () => onChoose(label))
    return { label, anchor, group, line, head, text }
  })

  // called on every frame so the arrows follow the turning brain
  function update(camera, isShown) {
    const { clientWidth: width, clientHeight: height } = holder
    const shown = []
    for (const item of items) {
      const visible = isShown(item)
      item.group.style.display = visible ? '' : 'none'
      if (!visible) continue
      const point = item.anchor.clone().project(camera)
      shown.push({ ...item, x: ((point.x + 1) / 2) * width, y: ((1 - point.y) / 2) * height })
    }
    if (!shown.length) return

    shown.sort((a, b) => a.y - b.y)
    const side = shown.reduce((sum, { x }) => sum + x, 0) / shown.length >= width / 2 ? 1 : -1
    const top = shown[0].y - 110
    const rows = shown.map((item, i) => ({ ...item, row: top + i * 30 }))
    // one shared column for the names, just past the longest slanted line
    const column = side * Math.max(...rows.map(({ x, y, row }) => side * x + Math.abs(y - row))) + side * 40

    for (const { x, y, row, line, head, text } of rows) {
      const rise = row - y
      const bend = x + side * Math.abs(rise)
      line.setAttribute('points', `${x},${y} ${bend},${row} ${column},${row}`)

      // arrow head pointing back along the slanted line
      const [ux, uy] = [side * Math.SQRT1_2, Math.sign(rise || -1) * Math.SQRT1_2]
      head.setAttribute('d', `M${x},${y} L${x + ux * 11 - uy * 4},${y + uy * 11 + ux * 4} L${x + ux * 11 + uy * 4},${y + uy * 11 - ux * 4} Z`)

      text.setAttribute('x', column + side * 6)
      text.setAttribute('y', row + 5)
      text.setAttribute('text-anchor', side > 0 ? 'start' : 'end')
    }
  }

  return { update, remove: () => svg.remove() }
}
