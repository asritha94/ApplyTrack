export default function LoadingScreen({ label = 'Loading...' }) {
  return (
    <div className="loading-screen" role="status">
      <span className="spinner" />
      <span>{label}</span>
    </div>
  )
}
