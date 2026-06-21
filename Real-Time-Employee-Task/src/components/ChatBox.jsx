import { useEffect, useRef, useState } from "react";
import socket from "../services/socket";
export default function ChatBox({ employee, senderRole, onClose }) {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const bottomRef = useRef(null);
  const roomId = `room_${employee.id}`;
  useEffect(() => {
    socket.emit('join_room', roomId)
    socket.emit('load_messages', roomId)
    socket.on('messages_loaded', (history) => {
      setMessages(history)
      setLoading(false)
    })
    socket.on('receive_message', (msg) => {
      setMessages((prev) => [...prev, msg])
    })
    return () => {
      socket.off('messages_loaded')
      socket.off('receive_message')
    }
  }, [roomId])
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])
  const sendMessage = () => {
    if (!text.trim()) return;
    const msg = { roomId, sender: senderRole, text, timestamp: Date.now() }
    socket.emit('send_message', msg)
    setText('')
  };

   return (
    <div className="bg-white rounded-2xl shadow border flex flex-col h-[500px]">
      <div className="flex justify-between items-center px-4 py-3 border-b">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 text-xs font-semibold">
            {employee.name.charAt(0)}
          </div>
          <span className="font-medium text-sm text-gray-900">{employee.name}</span>
        </div>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-lg">✕</button>
      </div>
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2">
        {loading ? (
          <p className="text-center text-gray-400 text-sm mt-4">Loading messages...</p>
        ) : messages.length === 0 ? (
          <p className="text-center text-gray-400 text-sm mt-4">No messages yet</p>
        ) : (
          messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.sender === senderRole ? 'justify-end' : 'justify-start'}`}>
              <div className={`px-3 py-2 rounded-2xl text-sm max-w-[75%]
                ${msg.sender === senderRole
                  ? 'bg-indigo-600 text-white rounded-br-sm'
                  : 'bg-gray-100 text-gray-800 rounded-bl-sm'
                }`}
              >
                {msg.text}
              </div>
            </div>
          ))
        )}
        <div ref={bottomRef} />
      </div>
      <div className="border-t px-4 py-3 flex gap-2">
        <input
          className="flex-1 border border-gray-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          placeholder="Type a message..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
        />
        <button
          onClick={sendMessage}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl text-sm transition"
        >
          Send
        </button>
      </div>
    </div>
  )
}
