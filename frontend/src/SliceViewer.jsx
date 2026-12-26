import { useEffect, useRef } from 'react'
import { CLASSES } from './classes.js'

export default function SliceViewer({ images, labels, channel, slice, opacity, visible }) {
  const canvasRef = useRef(null)
  const [, depth, height, width] = images.shape
  useEffect(() => {
    const context = canvasRef.current.getContext('2d')
    const frame = context.createImageData(width, height)
    const size = height * width
    const imageStart = (channel * depth + slice) * size
    const labelStart = slice * size

    for (let i = 0; i < size; i++) {
      const value = images.data[imageStart + i]
      // values are z-scores, background is exactly 0
      const gray = value === 0 ? 0 : Math.max(0, Math.min(255, ((value + 2) / 5) * 255))
      const label = labels ? labels.data[labelStart + i] : 0
      const color = visible[label] && CLASSES[label]?.rgb
      for (let k = 0; k < 3; k++) {
        frame.data[i * 4 + k] = color ? gray * (1 - opacity) + color[k] * opacity : gray
      }
      // the empty background is see-through, so objects can overlap
      frame.data[i * 4 + 3] = value === 0 && !color ? 0 : 255
    }

    context.putImageData(frame, 0, 0)
  }, [images, labels, channel, slice, opacity, visible, depth, height, width])

  return <canvas className="stage" ref={canvasRef} width={width} height={height} aria-label={`Slice ${slice + 1}`} />
}
