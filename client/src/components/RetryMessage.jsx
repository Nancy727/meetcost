// Shown in place of something that could not be loaded.
export default function RetryMessage({ title, error, onRetry }) {
  return (
    <div className="card" role="alert">
      <p>
        <strong>{title}</strong>
      </p>
      <p>{error.message}</p>
      <button type="button" className="button button-primary" onClick={onRetry}>
        Try again
      </button>
    </div>
  );
}
