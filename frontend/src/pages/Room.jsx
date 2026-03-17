import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { socket } from "../socket";
import VideoPlayer from "../components/VideoPlayer";
import Controls from "../components/Controls";
import Chat from "../components/Chat";
import { CaptionToggle, CaptionOverlay } from "../components/Caption";

/* ─── SVG Icons ─────────────────────────────────────────────── */
const MicIcon = ({ muted }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    {muted ? (
      <>
        <line x1="1" y1="1" x2="23" y2="23"/>
        <path d="M9 9v3a3 3 0 0 0 5.12 2.12M15 9.34V4a3 3 0 0 0-5.94-.6"/>
        <path d="M17 16.95A7 7 0 0 1 5 12v-2m14 0v2a7 7 0 0 1-.11 1.23"/>
        <line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/>
      </>
    ) : (
      <>
        <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/>
        <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
        <line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/>
      </>
    )}
  </svg>
);

const VideoIcon = ({ off }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    {off ? (
      <>
        <line x1="1" y1="1" x2="23" y2="23"/>
        <path d="M21 21H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h3m3-3h6l2 3h4a2 2 0 0 1 2 2v9.34"/>
      </>
    ) : (
      <>
        <polygon points="23 7 16 12 23 17 23 7"/>
        <rect x="1" y="5" width="15" height="14" rx="2" ry="2"/>
      </>
    )}
  </svg>
);

const ScreenShareIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="3" width="20" height="14" rx="2"/>
    <line x1="8" y1="21" x2="16" y2="21"/>
    <line x1="12" y1="17" x2="12" y2="21"/>
    <polyline points="17 8 12 3 7 8"/>
    <line x1="12" y1="3" x2="12" y2="13"/>
  </svg>
);

const UsersIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
    <circle cx="9" cy="7" r="4"/>
    <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
    <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
  </svg>
);

const ChatIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
  </svg>
);

const EndCallIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M10.68 13.31a16 16 0 0 0 3.41 2.6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7 2 2 0 0 1 1.72 2v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.42 19.42 0 0 1 4.26 8.5 19.79 19.79 0 0 1 1.2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.18 9.9a16 16 0 0 0 3.5 3.41z"/>
    <line x1="23" y1="1" x2="1" y2="23"/>
  </svg>
);

const ClockIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"/>
    <polyline points="12 6 12 12 16 14"/>
  </svg>
);

const SignalIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="1" y1="20" x2="1" y2="14"/>
    <line x1="6" y1="20" x2="6" y2="9"/>
    <line x1="11" y1="20" x2="11" y2="4"/>
    <line x1="16" y1="20" x2="16" y2="11"/>
    <line x1="21" y1="20" x2="21" y2="16"/>
  </svg>
);

/* ─── Styles ────────────────────────────────────────────────── */
const css = `
@import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=Manrope:wght@400;500;600;700&display=swap');
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}

.room-root{min-height:100vh;background:#030d1a;display:flex;flex-direction:column;font-family:'Manrope',sans-serif;color:#e2eaf4;position:relative;overflow:hidden}

.r-orb{position:absolute;border-radius:50%;pointer-events:none;filter:blur(90px)}
.r-orb-1{width:500px;height:500px;background:radial-gradient(circle,#0e5f7a,transparent 70%);top:-160px;left:-120px;opacity:.28}
.r-orb-2{width:380px;height:380px;background:radial-gradient(circle,#083a52,transparent 70%);bottom:-100px;right:340px;opacity:.32}
.r-orb-3{width:240px;height:240px;background:radial-gradient(circle,#14c8b0,transparent 70%);top:35%;right:370px;opacity:.1}

.r-grid{position:absolute;inset:0;background-image:linear-gradient(rgba(20,200,176,.025) 1px,transparent 1px),linear-gradient(90deg,rgba(20,200,176,.025) 1px,transparent 1px);background-size:48px 48px;pointer-events:none}

.r-topbar{position:relative;z-index:10;display:flex;align-items:center;justify-content:space-between;padding:11px 28px;border-bottom:1px solid rgba(20,200,176,.1);background:rgba(3,13,26,.8);backdrop-filter:blur(16px)}

.r-logo{display:flex;align-items:center;gap:9px}
.r-logo-dot{width:8px;height:8px;border-radius:50%;background:#14c8b0;box-shadow:0 0 10px rgba(20,200,176,.8);animation:rpulse 2s infinite}
.r-logo-text{font-family:'Syne',sans-serif;font-size:16px;font-weight:800;color:#14c8b0;text-shadow:0 0 16px rgba(20,200,176,.3)}
.r-logo-text span{color:#e2eaf4}

.r-topbar-center{display:flex;align-items:center;gap:16px}
.r-room-badge{font-size:12px;color:#6bbfce;background:rgba(20,200,176,.07);border:1px solid rgba(20,200,176,.18);border-radius:100px;padding:4px 14px;font-weight:600;letter-spacing:.04em}
.r-timer{display:flex;align-items:center;gap:5px;font-size:13px;font-weight:600;color:#3d7a8a;font-variant-numeric:tabular-nums}

.r-topbar-right{display:flex;align-items:center;gap:12px}
.r-signal{display:flex;align-items:center;gap:5px;font-size:11px;color:#14c8b0;font-weight:700;letter-spacing:.04em}
.r-participants{display:flex;align-items:center;gap:6px;background:rgba(20,200,176,.05);border:1px solid rgba(20,200,176,.14);border-radius:100px;padding:5px 12px;font-size:12px;color:#6bbfce;font-weight:600}

.r-body{position:relative;z-index:5;flex:1;display:flex;overflow:hidden}

.r-video-area{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px 28px 20px;gap:16px}

.r-video-card{position:relative;width:100%;max-width:820px;border-radius:22px;overflow:hidden;border:1px solid rgba(20,200,176,.18);background:#060f1c;box-shadow:0 0 0 1px rgba(20,200,176,.05),0 16px 64px rgba(0,0,0,.65),0 0 80px rgba(14,95,122,.18);animation:rfadeIn .5s ease}
.r-video-card::after{content:'';position:absolute;inset:auto 0 0 0;height:90px;background:linear-gradient(to top,rgba(3,13,26,.65),transparent);pointer-events:none}

.r-live-badge{position:absolute;top:14px;right:16px;z-index:2;display:flex;align-items:center;gap:6px;background:rgba(3,13,26,.65);backdrop-filter:blur(10px);border:1px solid rgba(20,200,176,.22);border-radius:100px;padding:4px 12px;font-size:11px;font-weight:700;letter-spacing:.07em;color:#14c8b0;text-transform:uppercase}
.r-live-pulse{width:6px;height:6px;border-radius:50%;background:#14c8b0;box-shadow:0 0 8px #14c8b0;animation:rpulse 1.5s infinite}

.r-name-tag{position:absolute;bottom:14px;left:16px;z-index:2;display:flex;align-items:center;gap:8px;background:rgba(3,13,26,.72);backdrop-filter:blur(10px);border:1px solid rgba(20,200,176,.18);border-radius:10px;padding:5px 14px 5px 8px;font-size:13px;font-weight:600;color:#9dd8e4;pointer-events:none}
.r-avatar{width:24px;height:24px;border-radius:50%;background:linear-gradient(135deg,#14c8b0,#0e7fa8);display:flex;align-items:center;justify-content:center;font-size:9px;font-weight:800;color:#fff;letter-spacing:.02em}

.r-controls-bar{width:100%;max-width:820px;background:rgba(5,16,30,.85);border:1px solid rgba(20,200,176,.12);border-radius:18px;padding:12px 22px;backdrop-filter:blur(20px);display:flex;align-items:center;justify-content:space-between;box-shadow:0 4px 32px rgba(0,0,0,.45)}
.r-ctrl-group{display:flex;align-items:center;gap:9px}

.r-ctrl-btn{width:46px;height:46px;border-radius:13px;border:1px solid rgba(20,200,176,.15);background:rgba(20,200,176,.05);color:#5aacbc;display:flex;align-items:center;justify-content:center;cursor:pointer;transition:all .2s;position:relative;outline:none}
.r-ctrl-btn:hover{background:rgba(20,200,176,.13);border-color:rgba(20,200,176,.38);color:#14c8b0;transform:translateY(-2px);box-shadow:0 4px 16px rgba(20,200,176,.18)}
.r-ctrl-btn.on{background:rgba(20,200,176,.14);border-color:rgba(20,200,176,.5);color:#14c8b0;box-shadow:0 0 14px rgba(20,200,176,.2)}
.r-ctrl-btn.off{background:rgba(239,68,68,.08);border-color:rgba(239,68,68,.25);color:#f87171}
.r-ctrl-btn.off:hover{background:rgba(239,68,68,.16);border-color:rgba(239,68,68,.5);color:#fca5a5;box-shadow:0 4px 14px rgba(239,68,68,.2);transform:translateY(-2px)}

.r-tooltip{position:absolute;bottom:calc(100% + 9px);left:50%;transform:translateX(-50%);background:rgba(3,13,26,.95);border:1px solid rgba(20,200,176,.2);border-radius:7px;padding:4px 10px;font-size:11px;font-weight:600;color:#6bbfce;white-space:nowrap;opacity:0;pointer-events:none;transition:opacity .15s;letter-spacing:.03em}
.r-ctrl-btn:hover .r-tooltip{opacity:1}

.r-ctrl-sep{width:1px;height:26px;background:rgba(20,200,176,.1);margin:0 2px}

.r-end-btn{height:46px;padding:0 22px;border-radius:13px;border:none;background:linear-gradient(135deg,#dc2626,#991b1b);color:#fff;display:flex;align-items:center;justify-content:center;gap:8px;cursor:pointer;font-family:'Manrope',sans-serif;font-size:13px;font-weight:700;transition:all .2s;box-shadow:0 4px 20px rgba(220,38,38,.3);letter-spacing:.02em;outline:none}
.r-end-btn:hover{transform:translateY(-2px);box-shadow:0 6px 28px rgba(220,38,38,.5)}
.r-end-btn:active{transform:translateY(0)}

.r-loading{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px}
.r-spinner{width:52px;height:52px;border-radius:50%;border:2px solid rgba(20,200,176,.1);border-top-color:#14c8b0;animation:rspin 1s linear infinite;box-shadow:0 0 20px rgba(20,200,176,.15)}
.r-loading-label{font-size:13px;color:#2e6070;font-weight:500;letter-spacing:.06em}

.r-chat-panel{width:320px;border-left:1px solid rgba(20,200,176,.09);display:flex;flex-direction:column;background:rgba(2,9,20,.72);backdrop-filter:blur(18px)}
.r-chat-head{padding:14px 18px;border-bottom:1px solid rgba(20,200,176,.09);display:flex;align-items:center;justify-content:space-between}
.r-chat-title{display:flex;align-items:center;gap:9px;font-size:12px;font-weight:700;color:#5aacbc;letter-spacing:.08em;text-transform:uppercase}
.r-chat-icon{width:27px;height:27px;border-radius:8px;background:rgba(20,200,176,.08);border:1px solid rgba(20,200,176,.18);display:flex;align-items:center;justify-content:center;color:#14c8b0}
.r-online-dot{width:7px;height:7px;border-radius:50%;background:#14c8b0;box-shadow:0 0 6px #14c8b0;animation:rpulse 2s infinite}
.r-chat-body{flex:1;overflow-y:auto;scrollbar-width:thin;scrollbar-color:rgba(20,200,176,.12) transparent}
.r-chat-body::-webkit-scrollbar{width:3px}
.r-chat-body::-webkit-scrollbar-thumb{background:rgba(20,200,176,.18);border-radius:3px}

@keyframes rpulse{0%,100%{opacity:1}50%{opacity:.35}}
@keyframes rspin{to{transform:rotate(360deg)}}
@keyframes rfadeIn{from{opacity:0;transform:scale(.985)}to{opacity:1;transform:scale(1)}}
`;

/* ─── Room Component ─────────────────────────────────────────── */
function Room() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [stream, setStream] = useState(null);
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [elapsed, setElapsed] = useState(0);
  const [screenStream, setScreenStream] = useState(null);
  const [sharing, setSharing] = useState(false);

  useEffect(() => {
    const tag = document.createElement("style");
    tag.textContent = css;
    document.head.appendChild(tag);
    return () => document.head.removeChild(tag);
  }, []);

  useEffect(() => {
    navigator.mediaDevices
      .getUserMedia({ video: true, audio: true })
      .then((currentStream) => {
        setStream(currentStream);
        socket.emit("join-room", id);
      });
  }, [id]);

  useEffect(() => {
    if (!stream) return;
    const t = setInterval(() => setElapsed(s => s + 1), 1000);
    return () => clearInterval(t);
  }, [stream]);

  const fmt = (s) =>
    `${Math.floor(s / 60).toString().padStart(2, "0")}:${(s % 60).toString().padStart(2, "0")}`;

  const toggleMic = () => {
    if (stream) { stream.getAudioTracks().forEach(t => (t.enabled = !micOn)); setMicOn(v => !v); }
  };
  const toggleCam = () => {
    if (stream) { stream.getVideoTracks().forEach(t => (t.enabled = !camOn)); setCamOn(v => !v); }
  };
  const toggleScreen = async () => {
    if (sharing) {
      // Stop screen share, restore camera
      if (screenStream) {
        screenStream.getTracks().forEach(t => t.stop());
      }
      setScreenStream(null);
      setSharing(false);
      socket.emit("stop-screen-share", id);
    } else {
      try {
        const screen = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true });
        setScreenStream(screen);
        setSharing(true);
        socket.emit("start-screen-share", id);
        // Auto-stop when user ends via browser UI
        screen.getVideoTracks()[0].onended = () => {
          setScreenStream(null);
          setSharing(false);
          socket.emit("stop-screen-share", id);
        };
      } catch (err) {
        console.error("Screen share error:", err);
      }
    }
  };

  const endCall = () => {
    if (screenStream) screenStream.getTracks().forEach(t => t.stop());
    if (stream) stream.getTracks().forEach(t => t.stop());
    navigate("/");
  };

  return (
    <div className="room-root">
      <div className="r-orb r-orb-1" /><div className="r-orb r-orb-2" /><div className="r-orb r-orb-3" />
      <div className="r-grid" />

      {/* Top bar */}
      <div className="r-topbar">
        <div className="r-logo">
          <div className="r-logo-dot" />
          <span className="r-logo-text">Meet<span>Now</span></span>
        </div>
        <div className="r-topbar-center">
          <span className="r-room-badge">#{id}</span>
          {stream && <div className="r-timer"><ClockIcon />{fmt(elapsed)}</div>}
        </div>
        <div className="r-topbar-right">
          <div className="r-signal"><SignalIcon />HD</div>
          <div className="r-participants"><UsersIcon />1 participant</div>
        </div>
      </div>

      {/* Body */}
      <div className="r-body">

        {/* Video + controls */}
        <div className="r-video-area">
          {stream ? (
            <>
              <div className="r-video-card">
                <VideoPlayer stream={sharing && screenStream ? screenStream : stream} />
                <div className="r-live-badge"><span className="r-live-pulse" />Live</div>
                <div className="r-name-tag">
                  <div className="r-avatar">YOU</div>
                  You
                </div>
                <CaptionOverlay />
              </div>

              <div className="r-controls-bar">
                {/* Left – raise hand */}
                <div className="r-ctrl-group">
                  <Controls roomId={id} />
                </div>

                {/* Center – mic / cam / screen */}
                <div className="r-ctrl-group">
                  <button className={`r-ctrl-btn ${micOn ? "on" : "off"}`} onClick={toggleMic} aria-label="Toggle mic">
                    <MicIcon muted={!micOn} />
                    <span className="r-tooltip">{micOn ? "Mute mic" : "Unmute mic"}</span>
                  </button>

                  <button className={`r-ctrl-btn ${camOn ? "on" : "off"}`} onClick={toggleCam} aria-label="Toggle camera">
                    <VideoIcon off={!camOn} />
                    <span className="r-tooltip">{camOn ? "Stop video" : "Start video"}</span>
                  </button>

                  <div className="r-ctrl-sep" />

                  <button className={`r-ctrl-btn ${sharing ? "on" : ""}`} onClick={toggleScreen} aria-label="Share screen">
                    <ScreenShareIcon />
                    <span className="r-tooltip">{sharing ? "Stop sharing" : "Share screen"}</span>
                  </button>
                </div>

                {/* Right – captions + end call */}
                <div className="r-ctrl-group">
                  <div className="r-ctrl-sep" style={{ margin: "0 2px" }} />
                  <CaptionToggle micOn={micOn} />
                  <button className="r-end-btn" onClick={endCall}>
                    <EndCallIcon />
                    End Call
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="r-loading">
              <div className="r-spinner" />
              <span className="r-loading-label">Connecting camera…</span>
            </div>
          )}
        </div>

        {/* Chat sidebar */}
        <div className="r-chat-panel">
          <div className="r-chat-head">
            <div className="r-chat-title">
              <div className="r-chat-icon"><ChatIcon /></div>
              In-call chat
            </div>
            <div className="r-online-dot" />
          </div>
          <div className="r-chat-body">
            <Chat />
          </div>
        </div>

      </div>
    </div>
  );
}

export default Room;