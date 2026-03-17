import { useRef,useEffect } from "react";

function VideoGrid({stream}){

  const videoRef = useRef();

  useEffect(()=>{

    if(stream){
      videoRef.current.srcObject = stream;
    }

  },[stream]);

  return(

    <div className="video-grid">

      <video
      ref={videoRef}
      autoPlay
      muted
      playsInline
      className="video-box"
      />

    </div>

  );

}

export default VideoGrid;