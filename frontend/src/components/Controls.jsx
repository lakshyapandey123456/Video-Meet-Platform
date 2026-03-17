import { socket } from "../socket";

function Controls({ roomId }) {

  const raiseHand = () => {

    const username = localStorage.getItem("username") || "Guest";

    socket.emit("raise-hand", {
      roomId,
      username
    });

  };

  return (

    <div className="controls">

      <button className="control-btn">🎤</button>

      <button className="control-btn">📷</button>

      <button className="control-btn">🖥</button>

      <button
        className="control-btn"
        onClick={raiseHand}
      >
        ✋
      </button>

      <button className="leave-btn">
        Leave
      </button>

    </div>

  );

}

export default Controls;