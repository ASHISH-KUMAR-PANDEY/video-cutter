export default function VideoInput({ value, onChange }) {
  return (
    <div className="form-group">
      <label htmlFor="videoUrl">Video URL</label>
      <input
        type="url"
        id="videoUrl"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="https://example.com/video.mp4"
        required
      />
    </div>
  );
}
