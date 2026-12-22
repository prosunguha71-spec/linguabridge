export default function Recorder({ recorder }) {
  const { recording, audioUrl, error, start, stop, reset } = recorder;

  return (
    <div className="recorder">
      {!recording && !audioUrl && (
        <button type="button" onClick={start}>Start recording</button>
      )}
      {recording && (
        <button type="button" onClick={stop}>Stop recording</button>
      )}
      {audioUrl && !recording && (
        <>
          <audio controls src={audioUrl} />
          <button type="button" className="secondary" onClick={reset}>Record again</button>
        </>
      )}
      {error && <p className="error">{error}</p>}
    </div>
  );
}
