import React, { useEffect, useRef, useState } from "react";
import SockJS from "sockjs-client";
import { Client } from "@stomp/stompjs";
import "./App.css";

function App() {
  const currentUser = "raju@gmail.com";

  const users = ["test@gmail.com", "student@gmail.com", "friend@gmail.com"];

  const [selectedUser, setSelectedUser] = useState("test@gmail.com");
  const selectedUserRef = useRef("test@gmail.com");

  const [stompClient, setStompClient] = useState(null);
  const [connected, setConnected] = useState(false);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);

  const chatEndRef = useRef(null);

  useEffect(() => {
    selectedUserRef.current = selectedUser;

    fetch(
      `http://localhost:8080/api/messages/chat?senderEmail=${currentUser}&receiverEmail=${selectedUser}`
    )
      .then((res) => res.json())
      .then((data) => setMessages(data))
      .catch((err) => console.log(err));
  }, [selectedUser]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    const client = new Client({
      webSocketFactory: () => new SockJS("http://localhost:8080/chat"),
      reconnectDelay: 5000,

      onConnect: () => {
        console.log("Connected");
        setConnected(true);

        client.subscribe("/topic/messages", (msg) => {
          const newMessage = JSON.parse(msg.body);
          const selected = selectedUserRef.current;

          if (
            (newMessage.senderEmail === currentUser &&
              newMessage.receiverEmail === selected) ||
            (newMessage.senderEmail === selected &&
              newMessage.receiverEmail === currentUser)
          ) {
            setMessages((prev) => [...prev, newMessage]);
          }
        });
      },

      onDisconnect: () => {
        setConnected(false);
      },
    });

    client.activate();
    setStompClient(client);

    return () => {
      client.deactivate();
    };
  }, []);

  const formatDate = (date) => {
    const today = new Date();

    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return "Today";
    }

    if (date.toDateString() === yesterday.toDateString()) {
      return "Yesterday";
    }

    return date.toLocaleDateString();
  };

  const formatTime = (date) => {
    return date.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const sendMessage = () => {
    if (!connected || !stompClient) {
      alert("Chat is still connecting. Please wait.");
      return;
    }

    if (message.trim() !== "") {
      stompClient.publish({
        destination: "/app/sendMessage",
        body: JSON.stringify({
          senderEmail: currentUser,
          receiverEmail: selectedUser,
          content: message,
        }),
      });

      setMessage("");
    }
  };

  return (
    <div className="main-wrapper">
      <div className="top-navbar">
        <div className="top-brand">
          <img src={require("./logo.png")} alt="logo" className="top-logo" />
          <span>ChatConnect Web</span>
        </div>

        <div className="top-user">
          <span>{currentUser}</span>
          <img
            src={`https://ui-avatars.com/api/?name=${currentUser}&background=075e54&color=fff`}
            alt="profile"
            className="top-profile"
          />
        </div>
      </div>

      <div className="app">
        <div className="sidebar">

          <p className="me">Logged in: {currentUser}</p>

          {users.map((user) => (
            <div
              key={user}
              className={selectedUser === user ? "user active" : "user"}
              onClick={() => setSelectedUser(user)}
            >
              <img
                src={`https://ui-avatars.com/api/?name=${user}&background=25d366&color=fff`}
                alt="profile"
                className="profile-img"
              />
              <span>{user}</span>
            </div>
          ))}
        </div>

        <div className="chat">
          <div className="chat-header">
            <h3>{selectedUser}</h3>
            <span className="status">
              {connected ? "Online" : "Connecting..."}
            </span>
          </div>

          <div className="chat-body">
            {messages.map((msg, index) => {
              const msgDate = new Date(
                msg.sentAt || msg.timestamp || new Date()
              );
              const prevMsg = messages[index - 1];

              const showDate =
                !prevMsg ||
                new Date(
                  prevMsg.sentAt || prevMsg.timestamp || new Date()
                ).toDateString() !== msgDate.toDateString();

              return (
                <React.Fragment key={index}>
                  {showDate && (
                    <div className="date-divider">{formatDate(msgDate)}</div>
                  )}

                  <div
                    className={
                      msg.senderEmail === currentUser
                        ? "message sent"
                        : "message received"
                    }
                  >
                    <div className="sender-name">{msg.senderEmail}</div>
                    <div>{msg.content}</div>
                    <div className="message-time">{formatTime(msgDate)}</div>
                  </div>
                </React.Fragment>
              );
            })}

            <div ref={chatEndRef}></div>
          </div>

          <div className="chat-footer">
            <input
              type="text"
              placeholder="Type a message..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") sendMessage();
              }}
            />
            <button onClick={sendMessage} disabled={!connected}>
              Send
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;