import { useEffect, useRef } from 'react'

const REPO = 'https://github.com/E-Zakirovich/brain-tumor-3d-segmentation'

const SCANS = [
  ['T1', 'Normal anatomy of the brain.'],
  ['T1 contrast', 'The actively growing tumor lights up.'],
  ['T2', 'Fluid shows bright.'],
  ['FLAIR', 'Swelling around the tumor stands out.'],
]

const STEPS = [
  ['Encode', 'Each scan is normalized and saved as NumPy arrays.'],
  ['Split', 'Cases are shuffled into train, validation and test sets (80 / 10 / 10).'],
  ['Load', 'A pipeline reads the sets from disk only when needed.'],
  ['Train', 'A 2D U-Net is planned first, then a 3D one.', 'Next'],
]

const CODE = [
  ['model/pipe', 'Encoder, splitter and data loading in Python.'],
  ['model/train.py', 'Training loop, not written yet.'],
  ['frontend', 'This viewer, built with React, Vite and three.js.'],
  ['backend', 'Will serve predictions once the model is trained.'],
]

// the first screen: nothing loads until one of the demo buttons is pressed
export default function Landing({ onDemo, openButton, busy }) {
  const pageRef = useRef(null)

  // sections ease in as they are scrolled into view
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => entry.isIntersecting && entry.target.classList.add('seen')),
      { root: pageRef.current, threshold: 0.15 },
    )
    pageRef.current.querySelectorAll('section').forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [])

  const demoButton = (
    <button className="demo" onClick={onDemo} disabled={busy}>Try demo</button>
  )

  return (
    <div className="landing" ref={pageRef}>
      <header className="hero">
        <div className="orbit" aria-hidden="true">
          <span className="ring one"><i /></span>
          <span className="ring two"><i /></span>
          <span className="ring three"><i /></span>
          <svg className="brain-art" viewBox="0 0 200 170">
            <path pathLength="1" d="M98 22C84 8 56 12 50 32C30 32 18 50 26 66C10 76 10 104 30 112C28 132 48 146 66 138C74 154 96 152 98 134Z" />
            <path pathLength="1" d="M102 22C116 8 144 12 150 32C170 32 182 50 174 66C190 76 190 104 170 112C172 132 152 146 134 138C126 154 104 152 102 134Z" />
            <path pathLength="1" d="M50 32C52 46 62 52 74 48M26 66C40 62 50 70 50 82M30 112C40 100 56 100 62 110M66 138C62 126 68 116 80 116M98 66C82 62 70 72 74 88M150 32C148 46 138 52 126 48M174 66C160 62 150 70 150 82M170 112C160 100 144 100 138 110M134 138C138 126 132 116 120 116M102 92C118 96 130 86 126 70" />
            <circle cx="138" cy="72" r="9" />
          </svg>
        </div>
        <h1>NeuroView</h1>
        <p className="lead">See a brain tumor in 3D, slice by slice.</p>
        <div className="landing-actions">
          {demoButton}
          {openButton}
        </div>
        <button className="more" onClick={() => pageRef.current.querySelector('section').scrollIntoView({ behavior: 'smooth' })}>
          Learn more ↓
        </button>
      </header>

      <section>
        <h2>What it does</h2>
        <p>Gliomas are brain tumors made of different tissues. This project aims to outline them automatically in MRI scans, and NeuroView shows the result: a rotatable 3D brain beside the original slices.</p>
        <div className="cards">
          {SCANS.map(([name, text]) => (
            <article key={name}><h3>{name}</h3><p>{text}</p></article>
          ))}
        </div>
      </section>

      <section>
        <h2>Model and data</h2>
        <p>The data comes from the BraTS 2023 glioma challenge. A 30-case subset is used for development, each with four MRI scans and an expert-labeled mask of necrotic core, edema and enhancing tumor.</p>
        <p className="notice">The model is not trained yet. The tumor shown in the demo is the expert label from the dataset, not a prediction.</p>
        <ol className="cards">
          {STEPS.map(([name, text, tag]) => (
            <li key={name}><h3>{name}{tag && <em>{tag}</em>}</h3><p>{text}</p></li>
          ))}
        </ol>
      </section>

      <section>
        <h2>Codebase</h2>
        <p>Open source under the MIT License.</p>
        <div className="cards">
          {CODE.map(([name, text]) => (
            <article key={name}><h3><code>{name}</code></h3><p>{text}</p></article>
          ))}
        </div>
        <a className="repo" href={REPO} target="_blank" rel="noreferrer">View on GitHub ↗</a>
      </section>

      <section className="final">
        <h2>Try it yourself</h2>
        <p>Open the demo case and turn the brain around.</p>
        <div className="landing-actions">{demoButton}</div>
        <small>For research and learning, not for diagnosis. Your files stay in your browser.</small>
      </section>
    </div>
  )
}
