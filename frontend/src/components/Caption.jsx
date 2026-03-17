import { useState, useEffect, useRef, useCallback } from "react";
import { socket } from "../socket";
import { useParams } from "react-router-dom";

/* ── Styles ─────────────────────────────────────────────────── */
const captionCss = `
.caption-overlay {
  position: absolute;
  bottom: 60px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 10;
  width: calc(100% - 40px);
  max-width: 700px;
  pointer-events: none;
}
.caption-box {
  background: rgba(0,0,0,0.72);
  backdrop-filter: blur(12px);
  border: 1px solid rgba(20,200,176,0.22);
  border-radius: 12px;
  padding: 10px 18px;
  text-align: center;
  min-height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 8px;
  box-shadow: 0 4px 24px rgba(0,0,0,0.4);
  transition: opacity 0.3s ease;
}
.caption-box.empty { opacity: 0; }
.caption-text {
  font-family: 'Manrope', sans-serif;
  font-size: 15px;
  font-weight: 500;
  color: #ffffff;
  line-height: 1.5;
  letter-spacing: 0.01em;
  text-shadow: 0 1px 4px rgba(0,0,0,0.8);
}
.caption-text .interim {
  color: rgba(255,255,255,0.5);
  font-style: italic;
}
.caption-speaker {
  font-family: 'Manrope', sans-serif;
  font-size: 11px;
  font-weight: 700;
  color: #14c8b0;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  white-space: nowrap;
  flex-shrink: 0;
}
.caption-toggle-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  height: 36px;
  padding: 0 14px;
  border-radius: 10px;
  border: 1px solid rgba(20,200,176,0.2);
  background: rgba(20,200,176,0.06);
  color: #5aacbc;
  font-family: 'Manrope', sans-serif;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s;
  letter-spacing: 0.04em;
  outline: none;
}
.caption-toggle-btn:hover {
  background: rgba(20,200,176,0.14);
  border-color: rgba(20,200,176,0.42);
  color: #14c8b0;
  transform: translateY(-1px);
}
.caption-toggle-btn.active {
  background: rgba(20,200,176,0.14);
  border-color: rgba(20,200,176,0.5);
  color: #14c8b0;
  box-shadow: 0 0 12px rgba(20,200,176,0.18);
}
.caption-mic-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #14c8b0;
  box-shadow: 0 0 6px #14c8b0;
  animation: capPulse 1.2s infinite;
  flex-shrink: 0;
}
.caption-unsupported {
  font-size: 11px;
  color: #f87171;
  padding: 4px 8px;
  background: rgba(239,68,68,0.08);
  border: 1px solid rgba(239,68,68,0.2);
  border-radius: 8px;
}
@keyframes capPulse {
  0%,100% { opacity:1; transform:scale(1); }
  50% { opacity:0.4; transform:scale(0.7); }
}
`;

/* ── Module-level shared state (singleton across instances) ─── */
let _captionsOn = false;
let _finalText = "";
let _interimText = "";
let _remoteCaptions = [];
const _listeners = new Set();

function notifyAll() {
  _listeners.forEach(fn => fn({
    captionsOn: _captionsOn,
    finalText: _finalText,
    interimText: _interimText,
    remoteCaptions: [..._remoteCaptions],
  }));
}

/* ── CaptionToggle: the CC button in the controls bar ───────── */
export function CaptionToggle({ micOn }) {
  const { id: roomId } = useParams();
  const [state, setState] = useState(() => ({
    captionsOn: _captionsOn,
    finalText: _finalText,
    interimText: _interimText,
    remoteCaptions: [..._remoteCaptions],
  }));
  const recognitionRef = useRef(null);
  const clearTimerRef = useRef(null);
  const username = localStorage.getItem("username") || "You";
  const isSupported = typeof window !== "undefined" &&
    ("SpeechRecognition" in window || "webkitSpeechRecognition" in window);

  // Inject styles once
  useEffect(() => {
    if (!document.getElementById("caption-styles")) {
      const tag = document.createElement("style");
      tag.id = "caption-styles";
      tag.textContent = captionCss;
      document.head.appendChild(tag);
    }
    return () => {
      const s = document.getElementById("caption-styles");
      if (s) s.remove();
    };
  }, []);

  // Subscribe to shared state
  useEffect(() => {
    _listeners.add(setState);
    return () => _listeners.delete(setState);
  }, []);

  // Listen for remote captions from socket
  useEffect(() => {
    const handler = ({ username: sender, text }) => {
      _remoteCaptions = _remoteCaptions.filter(c => c.sender !== sender);
      _remoteCaptions = [..._remoteCaptions, { sender, text, id: Date.now() }];
      notifyAll();
      setTimeout(() => {
        _remoteCaptions = _remoteCaptions.filter(c => c.sender !== sender);
        notifyAll();
      }, 4000);
    };
    socket.on("caption", handler);
    return () => socket.off("caption", handler);
  }, []);

  const stopRecognition = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.onend = null;
      try { recognitionRef.current.stop(); } catch (_) {}
      recognitionRef.current = null;
    }
    _finalText = "";
    _interimText = "";
    if (clearTimerRef.current) clearTimeout(clearTimerRef.current);
    notifyAll();
  }, []);

  const startRecognition = useCallback(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SR();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-US";

    recognition.onresult = (event) => {
      let interim = "", final = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const t = event.results[i][0].transcript;
        if (event.results[i].isFinal) final += t;
        else interim += t;
      }
      if (final) {
        _finalText = final;
        _interimText = "";
        notifyAll();
        socket.emit("caption", { roomId, username, text: final });
        clearTimerRef.current = setTimeout(() => {
          _finalText = "";
          notifyAll();
        }, 4000);
      } else {
        _interimText = interim;
        notifyAll();
      }
    };

    recognition.onerror = (e) => {
      if (e.error !== "no-speech") console.warn("Caption error:", e.error);
    };

    recognition.onend = () => {
      if (recognitionRef.current && _captionsOn) {
        try { recognition.start(); } catch (_) {}
      }
    };

    recognition.start();
    recognitionRef.current = recognition;
  }, [roomId, username]);

  useEffect(() => {
    if (_captionsOn && micOn) {
      startRecognition();
    } else {
      stopRecognition();
    }
    return stopRecognition;
  }, [state.captionsOn, micOn, startRecognition, stopRecognition]);

  const toggle = () => {
    if (!isSupported) return;
    _captionsOn = !_captionsOn;
    notifyAll();
  };

  if (!isSupported) {
    return (
      <span className="caption-unsupported" title="Browser doesn't support live captions">
        CC ✗
      </span>
    );
  }

  return (
    <button
      className={`caption-toggle-btn ${state.captionsOn ? "active" : ""}`}
      onClick={toggle}
      title={state.captionsOn ? "Turn off captions" : "Turn on live captions"}
    >
      {state.captionsOn && <span className="caption-mic-dot" />}
      CC {state.captionsOn ? "On" : "Off"}
    </button>
  );
}

/* ── CaptionOverlay: rendered inside the video card ─────────── */
export function CaptionOverlay() {
  const [state, setState] = useState(() => ({
    captionsOn: _captionsOn,
    finalText: _finalText,
    interimText: _interimText,
    remoteCaptions: [..._remoteCaptions],
  }));

  useEffect(() => {
    _listeners.add(setState);
    return () => _listeners.delete(setState);
  }, []);

  if (!state.captionsOn) return null;

  const { finalText, interimText, remoteCaptions } = state;
  const hasLocal = finalText || interimText;
  const hasRemote = remoteCaptions.length > 0;
  const isEmpty = !hasLocal && !hasRemote;
  const username = localStorage.getItem("username") || "You";

  return (
    <div className="caption-overlay">
      <div className={`caption-box ${isEmpty ? "empty" : ""}`}>
        {hasLocal ? (
          <>
            <span className="caption-speaker">{username}:</span>
            <span className="caption-text">
              {finalText}
              {interimText && <span className="interim"> {interimText}</span>}
            </span>
          </>
        ) : hasRemote ? (
          remoteCaptions.map(c => (
            <span key={c.id} className="caption-text">
              <span className="caption-speaker" style={{ marginRight: 6 }}>{c.sender}:</span>
              {c.text}
            </span>
          ))
        ) : null}
      </div>
    </div>
  );
}

export default CaptionToggle;
