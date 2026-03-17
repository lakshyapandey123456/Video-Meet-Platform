import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

const css = `
@import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=Manrope:wght@400;500;600;700&display=swap');
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}

.join-root {
  min-height: 100vh;
  background: #030d1a;
  font-family: 'Manrope', sans-serif;
  color: #e2eaf4;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
}

/* Orbs */
.j-orb { position:absolute; border-radius:50%; pointer-events:none; filter:blur(80px); }
.j-orb-1 { width:480px;height:480px;background:radial-gradient(circle,#0e5f7a,transparent 70%);top:-160px;left:-120px;opacity:.28; }
.j-orb-2 { width:360px;height:360px;background:radial-gradient(circle,#063a52,transparent 70%);bottom:-100px;right:-80px;opacity:.3; }
.j-orb-3 { width:220px;height:220px;background:radial-gradient(circle,#14c8b0,transparent 70%);top:60%;left:65%;opacity:.1; }

.j-grid {
  position:absolute;inset:0;pointer-events:none;
  background-image:
    linear-gradient(rgba(20,200,176,.03) 1px, transparent 1px),
    linear-gradient(90deg, rgba(20,200,176,.03) 1px, transparent 1px);
  background-size: 48px 48px;
}

/* Card */
.join-card {
  position: relative;
  z-index: 5;
  width: 100%;
  max-width: 440px;
  background: rgba(7, 20, 36, 0.75);
  border: 1px solid rgba(20,200,176,.16);
  border-radius: 24px;
  padding: 44px 40px 40px;
  backdrop-filter: blur(20px);
  box-shadow: 0 0 0 1px rgba(20,200,176,.05), 0 24px 80px rgba(0,0,0,.55), 0 0 60px rgba(14,95,122,.12);
  animation: jfadeUp .5s ease both;
}

/* Top logo row */
.j-logo-row {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  margin-bottom: 32px;
}
.j-logo-dot {
  width: 9px; height: 9px;
  border-radius: 50%;
  background: #14c8b0;
  box-shadow: 0 0 10px rgba(20,200,176,.8);
  animation: jpulse 2s infinite;
}
.j-logo-text {
  font-family: 'Syne', sans-serif;
  font-size: 17px;
  font-weight: 800;
  color: #14c8b0;
  text-shadow: 0 0 16px rgba(20,200,176,.3);
}
.j-logo-text span { color: #e2eaf4; }

/* Heading */
.j-heading {
  text-align: center;
  margin-bottom: 8px;
}
.j-heading h1 {
  font-family: 'Syne', sans-serif;
  font-size: 28px;
  font-weight: 800;
  letter-spacing: -.02em;
  color: #e2eaf4;
  line-height: 1.1;
}
.j-heading h1 span {
  background: linear-gradient(90deg, #14c8b0, #38bdf8);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}
.j-sub {
  text-align: center;
  font-size: 13px;
  color: #3d7a8a;
  margin-bottom: 32px;
  font-weight: 500;
  line-height: 1.5;
}

/* Input group */
.j-field {
  margin-bottom: 16px;
}
.j-label {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: .08em;
  text-transform: uppercase;
  color: #2e6878;
  margin-bottom: 8px;
}
.j-label-icon {
  width: 16px; height: 16px;
  color: #14c8b0;
  opacity: .7;
}
.j-input {
  width: 100%;
  background: rgba(255,255,255,.04);
  border: 1px solid rgba(20,200,176,.18);
  border-radius: 12px;
  padding: 13px 16px;
  font-family: 'Manrope', sans-serif;
  font-size: 14px;
  font-weight: 500;
  color: #e2eaf4;
  outline: none;
  transition: border-color .2s, box-shadow .2s, background .2s;
  letter-spacing: .01em;
}
.j-input::placeholder { color: #254555; }
.j-input:focus {
  border-color: rgba(20,200,176,.5);
  background: rgba(20,200,176,.04);
  box-shadow: 0 0 0 3px rgba(20,200,176,.07);
}

/* Divider */
.j-divider {
  display: flex; align-items: center; gap: 12px;
  margin: 20px 0;
  color: #1a3a45; font-size: 11px; font-weight: 700; letter-spacing: .08em;
}
.j-divider::before,.j-divider::after {
  content:''; flex:1; height:1px; background:rgba(20,200,176,.08);
}

/* Join button */
.j-btn {
  width: 100%;
  background: linear-gradient(135deg, #14c8b0 0%, #0e7fa8 100%);
  border: none;
  border-radius: 13px;
  padding: 15px;
  font-family: 'Manrope', sans-serif;
  font-size: 15px;
  font-weight: 700;
  color: #fff;
  cursor: pointer;
  transition: all .2s;
  box-shadow: 0 4px 24px rgba(20,200,176,.28);
  letter-spacing: .02em;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  margin-top: 8px;
}
.j-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 32px rgba(20,200,176,.42);
}
.j-btn:active { transform: translateY(0); }
.j-btn-arrow {
  width: 22px; height: 22px;
  border-radius: 50%;
  background: rgba(255,255,255,.22);
  display: flex; align-items: center; justify-content: center;
  font-size: 13px;
}

/* Footer hint */
.j-footer {
  text-align: center;
  margin-top: 22px;
  font-size: 12px;
  color: #1e4a58;
  font-weight: 500;
}
.j-footer a {
  color: #14c8b0;
  text-decoration: none;
  font-weight: 600;
  cursor: pointer;
}
.j-footer a:hover { text-decoration: underline; }

/* Error shake */
.j-input.error {
  border-color: rgba(239,68,68,.5);
  box-shadow: 0 0 0 3px rgba(239,68,68,.08);
  animation: jshake .35s ease;
}
.j-err-msg {
  font-size: 11px;
  color: #f87171;
  margin-top: 6px;
  font-weight: 600;
  letter-spacing: .02em;
  display: flex;
  align-items: center;
  gap: 5px;
}

@keyframes jpulse { 0%,100%{opacity:1} 50%{opacity:.35} }
@keyframes jfadeUp { from{opacity:0;transform:translateY(22px)} to{opacity:1;transform:translateY(0)} }
@keyframes jshake {
  0%,100%{transform:translateX(0)}
  20%{transform:translateX(-6px)}
  40%{transform:translateX(6px)}
  60%{transform:translateX(-4px)}
  80%{transform:translateX(4px)}
}
`;

/* SVG icons */
const UserIcon = () => (
  <svg className="j-label-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
    <circle cx="12" cy="7" r="4"/>
  </svg>
);

const HashIcon = () => (
  <svg className="j-label-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="4" y1="9" x2="20" y2="9"/><line x1="4" y1="15" x2="20" y2="15"/>
    <line x1="10" y1="3" x2="8" y2="21"/><line x1="16" y1="3" x2="14" y2="21"/>
  </svg>
);

const WarnIcon = () => (
  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
  </svg>
);

function JoinRoom() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [roomId, setRoomId] = useState("");
  const [nameErr, setNameErr] = useState(false);
  const [roomErr, setRoomErr] = useState(false);

  useEffect(() => {
    const tag = document.createElement("style");
    tag.textContent = css;
    document.head.appendChild(tag);
    return () => document.head.removeChild(tag);
  }, []);

  const joinMeeting = () => {
    const ne = name.trim() === "";
    const re = roomId.trim() === "";
    setNameErr(ne);
    setRoomErr(re);
    if (ne || re) return;
    localStorage.setItem("username", name);
    navigate(`/room/${roomId}`);
  };

  const handleKey = (e) => { if (e.key === "Enter") joinMeeting(); };

  return (
    <div className="join-root">
      <div className="j-orb j-orb-1" />
      <div className="j-orb j-orb-2" />
      <div className="j-orb j-orb-3" />
      <div className="j-grid" />

      <div className="join-card">
        {/* Logo */}
        <div className="j-logo-row">
          <div className="j-logo-dot" />
          <span className="j-logo-text">Meet<span>Now</span></span>
        </div>

        {/* Heading */}
        <div className="j-heading">
          <h1>Join a <span>Meeting</span></h1>
        </div>
        <p className="j-sub">Enter your name and the room ID to jump in instantly.</p>

        {/* Name field */}
        <div className="j-field">
          <label className="j-label"><UserIcon />Your name</label>
          <input
            className={`j-input${nameErr ? " error" : ""}`}
            type="text"
            placeholder="e.g. Alex Johnson"
            value={name}
            onChange={(e) => { setName(e.target.value); setNameErr(false); }}
            onKeyDown={handleKey}
            autoFocus
          />
          {nameErr && <div className="j-err-msg"><WarnIcon />Please enter your name</div>}
        </div>

        {/* Room ID field */}
        <div className="j-field">
          <label className="j-label"><HashIcon />Room ID</label>
          <input
            className={`j-input${roomErr ? " error" : ""}`}
            type="text"
            placeholder="e.g. x4f2k9"
            value={roomId}
            onChange={(e) => { setRoomId(e.target.value); setRoomErr(false); }}
            onKeyDown={handleKey}
          />
          {roomErr && <div className="j-err-msg"><WarnIcon />Please enter a room ID</div>}
        </div>

        {/* CTA */}
        <button className="j-btn" onClick={joinMeeting}>
          Join Now
          <span className="j-btn-arrow">→</span>
        </button>

        {/* Footer */}
        <p className="j-footer">
          Don't have a room?{" "}
          <a onClick={() => navigate("/")}>Create one →</a>
        </p>
      </div>
    </div>
  );
}

export default JoinRoom;