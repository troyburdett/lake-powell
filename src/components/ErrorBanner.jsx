export default function ErrorBanner({ message, onRetry }) {
  return (
    <div className="error-banner">
      <span className="error-icon">!</span>
      <p>{message ?? 'Failed to load data.'}</p>
      {onRetry && (
        <button className="btn btn-secondary" onClick={onRetry}>
          Retry
        </button>
      )}
    </div>
  );
}
