// full screen cover that fades over the page while a case is being prepared
export default function Loader({ load }) {
  return (
    <div className={`loader ${load ? 'on' : ''}`} role="status" aria-hidden={!load}>
      <div className="spinner" />
      <p>{load?.step}</p>
      <div className={`progress ${load && load.progress === undefined ? 'busy' : ''}`}>
        <span style={{ transform: `scaleX(${load?.progress ?? 0.4})` }} />
      </div>
      <small>{load?.hint}</small>
    </div>
  )
}
