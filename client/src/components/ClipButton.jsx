export default function ClipButton({ onClick, loading, disabled }) {
  return (
    <button
      className="clip-button"
      onClick={onClick}
      disabled={disabled || loading}
    >
      {loading ? (
        <>
          <span className="spinner"></span>
          Processing...
        </>
      ) : (
        'Cut Clip'
      )}
    </button>
  );
}
