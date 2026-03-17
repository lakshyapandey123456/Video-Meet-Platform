import { useRef, useEffect } from "react";

function VideoPlayer({ stream }) {
  const ref = useRef(null);

  useEffect(() => {
    if (stream) {
      ref.current.srcObject = stream;
    }
  }, [stream]);

  return (
    <video
      ref={ref}
      autoPlay
      playsInline
      muted
      style={{ width: "400px" }}
    />
  );
}

export default VideoPlayer;