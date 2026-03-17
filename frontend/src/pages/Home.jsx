import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=Manrope:wght@400;500;600&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  .home-root {
    min-height: 100vh;
    background: #030d1a;
    font-family: 'Manrope', sans-serif;
    color: #e2eaf4;
    overflow: hidden;
    position: relative;
  }

  /* Background orbs */
  .orb {
    position: absolute;
    border-radius: 50%;
    filter: blur(80px);
    opacity: 0.35;
    pointer-events: none;
  }
  .orb-1 {
    width: 520px; height: 520px;
    background: radial-gradient(circle, #0e7fa8, transparent 70%);
    top: -120px; left: -100px;
    animation: float1 12s ease-in-out infinite;
  }
  .orb-2 {
    width: 420px; height: 420px;
    background: radial-gradient(circle, #0b4f6c, transparent 70%);
    bottom: -80px; right: -80px;
    animation: float2 14s ease-in-out infinite;
  }
  .orb-3 {
    width: 260px; height: 260px;
    background: radial-gradient(circle, #14c8b0, transparent 70%);
    top: 40%; left: 60%;
    animation: float3 10s ease-in-out infinite;
    opacity: 0.2;
  }

  @keyframes float1 { 0%,100%{transform:translate(0,0)} 50%{transform:translate(30px,40px)} }
  @keyframes float2 { 0%,100%{transform:translate(0,0)} 50%{transform:translate(-25px,-35px)} }
  @keyframes float3 { 0%,100%{transform:translate(0,0)} 50%{transform:translate(20px,-20px)} }

  /* Grid lines background */
  .grid-bg {
    position: absolute;
    inset: 0;
    background-image:
      linear-gradient(rgba(20,200,176,0.04) 1px, transparent 1px),
      linear-gradient(90deg, rgba(20,200,176,0.04) 1px, transparent 1px);
    background-size: 48px 48px;
    pointer-events: none;
  }

  /* Navbar */
  .navbar {
    position: relative;
    z-index: 10;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 20px 48px;
    border-bottom: 1px solid rgba(20,200,176,0.1);
    background: rgba(3,13,26,0.6);
    backdrop-filter: blur(12px);
  }
  .navbar-logo {
    font-family: 'Syne', sans-serif;
    font-size: 22px;
    font-weight: 800;
    letter-spacing: -0.02em;
    color: #14c8b0;
    text-shadow: 0 0 24px rgba(20,200,176,0.4);
  }
  .navbar-logo span { color: #e2eaf4; }
  .nav-btns { display: flex; gap: 12px; align-items: center; }

  .btn-ghost {
    background: transparent;
    border: 1px solid rgba(20,200,176,0.3);
    color: #a0bfcc;
    padding: 8px 20px;
    border-radius: 8px;
    font-family: 'Manrope', sans-serif;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s;
    letter-spacing: 0.02em;
  }
  .btn-ghost:hover {
    border-color: #14c8b0;
    color: #14c8b0;
    background: rgba(20,200,176,0.06);
  }

  .btn-solid {
    background: linear-gradient(135deg, #14c8b0, #0e7fa8);
    border: none;
    color: #fff;
    padding: 9px 22px;
    border-radius: 8px;
    font-family: 'Manrope', sans-serif;
    font-size: 13px;
    font-weight: 700;
    cursor: pointer;
    transition: all 0.2s;
    box-shadow: 0 4px 20px rgba(20,200,176,0.25);
    letter-spacing: 0.02em;
  }
  .btn-solid:hover {
    transform: translateY(-1px);
    box-shadow: 0 6px 28px rgba(20,200,176,0.4);
  }
  .btn-solid:active { transform: translateY(0); }

  /* Hero */
  .hero {
    position: relative;
    z-index: 5;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-height: calc(100vh - 73px);
    padding: 60px 24px;
    text-align: center;
  }

  .hero-tag {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    background: rgba(20,200,176,0.08);
    border: 1px solid rgba(20,200,176,0.2);
    border-radius: 100px;
    padding: 6px 16px;
    font-size: 12px;
    color: #14c8b0;
    font-weight: 600;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    margin-bottom: 28px;
    animation: fadeUp 0.6s ease both;
  }
  .hero-tag-dot {
    width: 6px; height: 6px;
    border-radius: 50%;
    background: #14c8b0;
    box-shadow: 0 0 8px #14c8b0;
    animation: blink 2s infinite;
  }
  @keyframes blink { 0%,100%{opacity:1} 50%{opacity:0.3} }

  .hero h1 {
    font-family: 'Syne', sans-serif;
    font-size: clamp(40px, 7vw, 76px);
    font-weight: 800;
    line-height: 1.05;
    letter-spacing: -0.03em;
    color: #e2eaf4;
    max-width: 780px;
    margin-bottom: 20px;
    animation: fadeUp 0.6s 0.1s ease both;
  }
  .hero h1 .accent {
    background: linear-gradient(90deg, #14c8b0, #38bdf8);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
  }

  .hero-sub {
    font-size: 17px;
    color: #7a9bb0;
    max-width: 460px;
    line-height: 1.65;
    margin-bottom: 48px;
    font-weight: 400;
    animation: fadeUp 0.6s 0.2s ease both;
  }

  /* Glass card */
  .glass-card {
    background: rgba(14, 30, 50, 0.6);
    border: 1px solid rgba(20,200,176,0.15);
    border-radius: 20px;
    padding: 32px 36px;
    width: 100%;
    max-width: 480px;
    backdrop-filter: blur(16px);
    box-shadow: 0 8px 48px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.05);
    animation: fadeUp 0.6s 0.3s ease both;
  }

  .card-label {
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: #3d7a8a;
    margin-bottom: 16px;
  }

  .input-row {
    display: flex;
    gap: 10px;
    margin-bottom: 16px;
  }

  .room-input {
    flex: 1;
    background: rgba(255,255,255,0.04);
    border: 1px solid rgba(20,200,176,0.2);
    border-radius: 10px;
    padding: 12px 16px;
    font-family: 'Manrope', sans-serif;
    font-size: 14px;
    color: #e2eaf4;
    outline: none;
    transition: border-color 0.2s, box-shadow 0.2s;
    letter-spacing: 0.04em;
  }
  .room-input::placeholder { color: #3d6070; }
  .room-input:focus {
    border-color: rgba(20,200,176,0.5);
    box-shadow: 0 0 0 3px rgba(20,200,176,0.08);
  }

  .btn-join {
    background: rgba(20,200,176,0.12);
    border: 1px solid rgba(20,200,176,0.35);
    color: #14c8b0;
    padding: 12px 22px;
    border-radius: 10px;
    font-family: 'Manrope', sans-serif;
    font-size: 14px;
    font-weight: 700;
    cursor: pointer;
    transition: all 0.2s;
    white-space: nowrap;
  }
  .btn-join:hover {
    background: rgba(20,200,176,0.2);
    box-shadow: 0 4px 16px rgba(20,200,176,0.2);
  }

  .divider {
    display: flex;
    align-items: center;
    gap: 12px;
    margin: 16px 0;
    color: #2a4a5a;
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.08em;
  }
  .divider::before, .divider::after {
    content: '';
    flex: 1;
    height: 1px;
    background: rgba(20,200,176,0.1);
  }

  .btn-create {
    width: 100%;
    background: linear-gradient(135deg, #14c8b0 0%, #0e7fa8 100%);
    border: none;
    color: #fff;
    padding: 14px;
    border-radius: 12px;
    font-family: 'Manrope', sans-serif;
    font-size: 15px;
    font-weight: 700;
    cursor: pointer;
    transition: all 0.2s;
    box-shadow: 0 4px 24px rgba(20,200,176,0.3);
    letter-spacing: 0.01em;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
  }
  .btn-create:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 32px rgba(20,200,176,0.45);
  }
  .btn-create:active { transform: translateY(0); }

  .btn-create-icon {
    width: 20px; height: 20px;
    border-radius: 50%;
    background: rgba(255,255,255,0.25);
    display: flex; align-items: center; justify-content: center;
    font-size: 13px;
    font-weight: 800;
  }

  /* Stats row */
  .stats-row {
    display: flex;
    gap: 36px;
    margin-top: 40px;
    animation: fadeUp 0.6s 0.45s ease both;
  }
  .stat { text-align: center; }
  .stat-num {
    font-family: 'Syne', sans-serif;
    font-size: 22px;
    font-weight: 800;
    color: #e2eaf4;
  }
  .stat-label {
    font-size: 11px;
    color: #3d6878;
    font-weight: 600;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    margin-top: 2px;
  }
  .stat-sep {
    width: 1px;
    background: rgba(20,200,176,0.1);
    align-self: stretch;
  }

  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(20px); }
    to   { opacity: 1; transform: translateY(0); }
  }
`;

function Home() {
  const navigate = useNavigate();
  const [roomId, setRoomId] = useState("");

  useEffect(() => {
    const style = document.createElement("style");
    style.textContent = css;
    document.head.appendChild(style);
    return () => document.head.removeChild(style);
  }, []);

  const createMeeting = () => {
    const id = Math.random().toString(36).substring(2, 8);
    navigate(`/room/${id}`);
  };

  const joinMeeting = () => {

  if(roomId.trim() === ""){
    alert("Please enter meeting ID");
    return;
  }

  navigate(`/room/${roomId}`);

};
  return (
    <div className="home-root">
      <div className="orb orb-1" />
      <div className="orb orb-2" />
      <div className="orb orb-3" />
      <div className="grid-bg" />

      <nav className="navbar">
        <div className="navbar-logo">Meet<span>Now</span></div>
        <div className="nav-btns">
          <button className="btn-ghost" onClick={() => navigate("/login")}>Login</button>
          <button className="btn-solid" onClick={() => navigate("/register")}>Sign Up</button>
        </div>
      </nav>

      <div className="hero">
        <div className="hero-tag">
          <span className="hero-tag-dot" />
          No downloads. No delays.
        </div>

        <h1>
          Video Meetings<br />
          <span className="accent">Made Simple</span>
        </h1>

        <p className="hero-sub">
          Connect with anyone, anywhere — instantly with MeetNow. Crystal-clear video, zero friction.
        </p>

        <div className="glass-card">
        <p className="card-label">Join a meeting</p>

<div className="input-row">

  <input
    className="room-input"
    type="text"
    placeholder="Enter Meeting ID"
    value={roomId}
    onChange={(e) => setRoomId(e.target.value)}
    onKeyDown={(e) => {
      if (e.key === "Enter") {
        joinMeeting();
      }
    }}
  />

  <button
    className="join-btn"
    onClick={joinMeeting}
  >
    Join Meeting
  </button>

</div>
          <div className="divider">or</div>

          <button className="btn-create" onClick={createMeeting}>
            <span className="btn-create-icon">+</span>
            Create New Meeting
          </button>
        </div>

        
      </div>
    </div>
  );
}

export default Home;