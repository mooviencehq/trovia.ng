/** Branded full-screen loader shown while the app boots or a route loads. */
export function SplashScreen({ label = 'Loading…' }: { label?: string }) {
  return (
    <div className="splash" role="status" aria-live="polite">
      <div className="splash-brand">
        <span className="splash-mark">
          <img src="/icons/icon-192.png" alt="" />
        </span>
        <b className="splash-name">Trovia</b>
        <span className="splash-tag">Local talent. Real impact.</span>
      </div>
      <div className="splash-loader" aria-hidden="true"><span /></div>
      <span className="splash-label">{label}</span>
    </div>
  )
}
