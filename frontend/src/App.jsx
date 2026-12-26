import { useEffect, useMemo, useRef, useState } from 'react'
import Brain3D from './Brain3D.jsx'
import Floating, { clampSize } from './Floating.jsx'
import Landing from './Landing.jsx'
import Loader from './Loader.jsx'
import SliceViewer from './SliceViewer.jsx'
import { CHANNELS, CLASSES } from './classes.js'
import { makeDemoCase } from './demo.js'
import { readNpy } from './npy.js'

// the brain on the left and the slice on the right, or stacked on tall screens
function startLayout() {
  const [width, height] = [window.innerWidth - 300, window.innerHeight - 60]
  const wide = width > height
  const size = clampSize(wide ? Math.min(width * 0.5, height) : Math.min(width, height * 0.55))
  return {
    brain: { x: wide ? width * 0.27 : width / 2, y: wide ? height / 2 : height * 0.27, size },
    slice: { x: wide ? width * 0.73 : width / 2, y: wide ? height / 2 : height * 0.75, size },
  }
}

// long enough for a fade to finish before the next heavy step starts
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

// downloads a file and reports how many bytes have arrived
async function download(name, onBytes) {
  const response = await fetch(`/demo/${name}`)
  if (!response.ok || response.headers.get('content-type')?.includes('text/html')) throw new Error('No demo files')
  const total = Number(response.headers.get('content-length'))
  const chunks = []
  let received = 0
  const reader = response.body.getReader()
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    chunks.push(value)
    received += value.length
    onBytes(received, total)
  }
  return new File(chunks, name)
}

function Slider({ label, value, text, ...input }) {
  return (
    <label className="slider">
      <span>{label}<output>{text}</output></span>
      <input type="range" value={value} {...input} />
    </label>
  )
}

export default function App() {
  const [scan, setScan] = useState(null)
  const [channel, setChannel] = useState(3)
  const [slice, setSlice] = useState(0)
  const [opacity, setOpacity] = useState(0.5)
  const [brainOpacity, setBrainOpacity] = useState(0.4)
  const [cut, setCut] = useState(0)
  const [visible, setVisible] = useState({ 1: true, 2: true, 3: true })
  const [resetKey, setResetKey] = useState(0)
  const [playing, setPlaying] = useState(true)
  const [boxes, setBoxes] = useState(startLayout)
  const [front, setFront] = useState('brain')
  const [spark, setSpark] = useState(null)
  // a new object every time, so choosing the same name again pulses again
  const choose = (label) => setSpark({ label: String(label) })
  const direction = useRef(1)
  const resizers = { brain: useRef(null), slice: useRef(null) }
  const [error, setError] = useState('')
  const [load, setLoad] = useState(null) // what the loading screen says, null when hidden

  // voxels per tumor region; BraTS voxels are 1 mm³, so 1000 voxels = 1 cm³
  const volumes = useMemo(() => {
    const counts = [0, 0, 0, 0]
    for (const label of scan?.labels?.data ?? []) counts[label]++
    return counts
  }, [scan])
  const depth = scan?.images.shape[1] ?? 1

  // first and last slice that contain brain, so playback skips the empty ends
  const range = useMemo(() => {
    if (!scan) return [0, 0]
    const [, slices, height, width] = scan.images.shape
    const size = height * width
    const used = []
    for (let z = 0; z < slices; z++) {
      if (scan.images.data.subarray(z * size, (z + 1) * size).some((v) => v !== 0)) used.push(z)
    }
    return [used[0] ?? 0, used.at(-1) ?? slices - 1]
  }, [scan])

  // while playing, the slices slide slowly up and down and the channels take turns
  useEffect(() => {
    if (!playing || !scan) return
    const [first, last] = range
    const slices = setInterval(() => {
      setSlice((s) => {
        if (s >= last) direction.current = -1
        if (s <= first) direction.current = 1
        return s + direction.current
      })
    }, 200)
    const channels = setInterval(() => setChannel((c) => (c + 1) % CHANNELS.length), 6000)
    return () => {
      clearInterval(slices)
      clearInterval(channels)
    }
  }, [playing, scan, range])

  const moveBox = (name) => (update) => setBoxes((all) => ({ ...all, [name]: update(all[name]) }))
  const resizeFront = (factor) => resizers[front].current?.(factor)
  const stepSlice = (step) => {
    setPlaying(false)
    setSlice((s) => Math.max(0, Math.min(depth - 1, s + step)))
  }

  function show(next) {
    setScan(next)
    setSlice(Math.floor(next.images.shape[1] / 2))
    setCut(0)
    setResetKey(0)
    setError('')
  }

  // lets the loading screen update, then hands the case to the views
  async function build(next) {
    setLoad({ step: 'Building the 3D brain…', hint: 'Turning 155 slices into surfaces. This takes a few seconds.' })
    await pause(150)
    show(next)
    // the loading screen is closed by the 3D view once it has drawn
  }

  // real case from public/demo if it is there, otherwise the synthetic one
  async function openDemo() {
    setError('')
    setLoad({ step: 'Preparing the demo…', progress: 0, hint: 'BraTS-GLI-00000-000' })
    await pause(600)
    let next
    try {
      const images = await download('images.npy', (received, total) =>
        setLoad({ step: 'Loading the MRI scan…', progress: total ? received / total : undefined, hint: `${Math.round(received / 1e6)} MB` }),
      )
      const labels = await download('labels.npy', () => {})
      next = { name: 'BraTS-GLI-00000-000', images: await readNpy(images), labels: await readNpy(labels) }
    } catch {
      next = makeDemoCase()
    }
    // a fresh object, so the 3D view is always rebuilt and reports back
    await build(next)
  }

  async function openFiles(event) {
    const files = [...event.target.files]
    event.target.value = ''
    const imageFile = files.find((f) => f.name.endsWith('images.npy'))
    const labelFile = files.find((f) => f.name.endsWith('labels.npy'))
    if (!imageFile) return setError('Select images.npy (labels.npy is optional).')

    setError('')
    setLoad({ step: 'Reading your files…', hint: imageFile.name })
    await pause(600)
    try {
      const images = await readNpy(imageFile)
      const labels = labelFile ? await readNpy(labelFile) : null
      if (images.shape.length !== 4 || images.shape[0] !== 4) throw new Error('images.npy must be (4, D, H, W).')
      if (labels && labels.shape.join() !== images.shape.slice(1).join()) throw new Error('labels.npy does not match images.npy.')
      await build({ name: imageFile.name, images, labels })
    } catch (problem) {
      setError(problem.message)
      setLoad(null)
    }
  }

  const fileButton = (className) => (
    <label className={`button ${className}`}>
      Open case
      <input type="file" accept=".npy" multiple onChange={openFiles} />
    </label>
  )

  return (
    <div className="app">

      {error && <p className="error" role="alert">{error}</p>}
      <Loader load={load} />

      {scan ? (
        <main>
          <Floating resizeRef={resizers.brain} box={boxes.brain} front={front === 'brain'} onFocus={() => setFront('brain')} onChange={moveBox('brain')}>
            <Brain3D images={scan.images} labels={scan.labels} brainOpacity={brainOpacity} cut={cut} visible={visible} resetKey={resetKey} playing={playing} spark={spark} onChoose={choose} onReady={() => setLoad(null)} />
          </Floating>
          <Floating resizeRef={resizers.slice} box={boxes.slice} front={front === 'slice'} onFocus={() => setFront('slice')} onChange={moveBox('slice')} onShiftScroll={stepSlice}>
            <SliceViewer {...scan} channel={channel} slice={slice} opacity={opacity} visible={visible} />
          </Floating>

          <div className="corner top-left">
            <button onClick={() => { setBoxes(startLayout()); setResetKey(resetKey + 1) }}>Reset view</button>
          </div>

          <div className="corner top-middle">
            <span className="group">
              {CHANNELS.map(({ key, name }, i) => (
                <button key={key} title={key} aria-pressed={i === channel} onClick={() => { setPlaying(false); setChannel(i) }}>{name}</button>
              ))}
            </span>
          </div>

          <div className="corner top-right">
            <div className="actions">
              <button onClick={() => setPlaying(!playing)}>{playing ? 'Pause' : 'Play'}</button>
              <button onClick={openDemo}>Demo case</button>
              {fileButton('primary')}
            </div>

            {scan.labels && Object.entries(CLASSES).map(([label, { name, rgb }]) => (
              <div className="check" key={label}>
                <input type="checkbox" aria-label={`Show ${name}`} checked={visible[label]} onChange={(e) => setVisible({ ...visible, [label]: e.target.checked })} />
                <span className="swatch" style={{ background: `rgb(${rgb})` }} />
                <button className="name" onClick={() => choose(label)}>{name}</button>
                <output>{(volumes[label] / 1000).toFixed(1)} cm³</output>
              </div>
            ))}

            <Slider label="Mask opacity" text={`${Math.round(opacity * 100)}%`} value={opacity} min="0" max="1" step="0.05" onChange={(e) => setOpacity(Number(e.target.value))} />
            <Slider label="Brain opacity" text={`${Math.round(brainOpacity * 100)}%`} value={brainOpacity} min="0" max="1" step="0.05" onChange={(e) => setBrainOpacity(Number(e.target.value))} />
            <Slider label="Cut from top" text={`${Math.round(cut * 100)}%`} value={cut} min="0" max="1" step="0.01" onChange={(e) => setCut(Number(e.target.value))} />
          </div>

          <div className="corner bottom-left">
            <span className="group">
              <button aria-pressed={front === 'brain'} onClick={() => setFront('brain')}>Brain in front</button>
              <button aria-pressed={front === 'slice'} onClick={() => setFront('slice')}>Slice in front</button>
            </span>
            <span className="group">
              <button aria-label="Make the front object smaller" onClick={() => resizeFront(1 / 1.15)}>−</button>
              <button aria-label="Make the front object bigger" onClick={() => resizeFront(1.15)}>+</button>
            </span>
          </div>

          <div className="corner bottom-middle">
            <input type="range" aria-label="Slice" min="0" max={depth - 1} value={slice} onChange={(e) => { setPlaying(false); setSlice(Number(e.target.value)) }} />
            <output>{slice + 1} / {depth}</output>
          </div>
        </main>
      ) : (
        <Landing onDemo={openDemo} openButton={fileButton('quiet')} busy={Boolean(load)} />
      )}
    </div>
  )
}
