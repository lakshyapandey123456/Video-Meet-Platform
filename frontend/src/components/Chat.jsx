import { useState, useEffect } from "react";
import { socket } from "../socket";
import { useParams } from "react-router-dom";

function Chat(){

  const { id } = useParams();

  const [message,setMessage] = useState("");
  const [messages,setMessages] = useState([]);

  const sendMessage = () => {

    if(message.trim() === "") return;

    socket.emit("send-message",{
      roomId:id,
      message
    });

    setMessages(prev => [...prev,{text:message,self:true}]);

    setMessage("");

  };

  useEffect(()=>{

    socket.on("receive-message",(msg)=>{

      setMessages(prev => [...prev,{text:msg,self:false}]);

    });

  },[]);

  return(

    <div className="chat-panel">

      <h3>Chat</h3>

      <div className="chat-messages">

        {messages.map((m,i)=>(
          <p key={i} className={m.self?"my-msg":"other-msg"}>
            {m.text}
          </p>
        ))}

      </div>

      <input
      value={message}
      onChange={(e)=>setMessage(e.target.value)}
      placeholder="Type message"
      />

      <button onClick={sendMessage}>
        Send
      </button>

    </div>

  );

}

export default Chat;