import { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { getChatHistory } from '../api/consultations';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

const ChatWindow = ({ expert, currentUser, onClose }) => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [connected, setConnected] = useState(false);
  const [loading, setLoading] = useState(true);
  const socketRef = useRef(null);
  const bottomRef = useRef(null);

  // Build deterministic room ID
  const roomId = [currentUser._id, expert._id].sort().join('_');
  const roomKey = `consultation_${roomId}`;

  // Load history
  useEffect(() => {
    getChatHistory(expert._id)
      .then((data) => {
        const mapped = (data.messages || []).map((m) => ({
          senderId: m.sender?._id || m.sender,
          senderName: m.sender?.name || 'Unknown',
          text: m.text,
          timestamp: m.timestamp,
        }));
        setMessages(mapped);
      })
      .catch(() => setMessages([]))
      .finally(() => setLoading(false));
  }, [expert._id]);

  // Socket connection
  useEffect(() => {
    const socket = io(SOCKET_URL, {
      auth: { token: localStorage.getItem('token') },
    });
    socketRef.current = socket;

    socket.on('connect', () => {
      setConnected(true);
      socket.emit('join_room', { roomId: roomKey });
    });

    socket.on('disconnect', () => setConnected(false));

    socket.on('receive_message', (msg) => {
      setMessages((prev) => [...prev, msg]);
    });

    return () => {
      socket.disconnect();
    };
  }, [roomKey]);

  // Auto-scroll
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = (e) => {
    e.preventDefault();
    const text = input.trim();
    if (!text || !socketRef.current) return;

    socketRef.current.emit('send_message', {
      roomId: roomKey,
      senderId: currentUser._id,
      senderName: currentUser.name,
      text,
    });

    setInput('');
  };

  const formatTime = (ts) => {
    if (!ts) return '';
    return new Date(ts).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="card p-0 flex flex-col h-[600px] overflow-hidden animate-fadeInUp" id="chat-window">
      {/* Header */}
      <div className="flex items-center gap-3 px-5 py-4 border-b border-slate-800 bg-slate-900/50">
        <div className="relative flex-shrink-0">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-400 to-pink-500 flex items-center justify-center font-bold text-white">
            {expert.name?.[0]?.toUpperCase()}
          </div>
          <span className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-slate-900 ${connected ? 'bg-emerald-400' : 'bg-slate-600'}`} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-slate-100 truncate">{expert.name}</p>
          <p className="text-xs text-slate-500">{connected ? 'Онлайн' : 'Соединение…'}</p>
        </div>
        <button
          id="close-chat-btn"
          onClick={onClose}
          className="p-2 rounded-lg text-slate-500 hover:text-slate-300 hover:bg-slate-800 transition-colors"
          aria-label="Закрыть чат"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3" id="chat-messages">
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="w-14 h-14 rounded-2xl bg-slate-800 flex items-center justify-center mb-3">
              <svg className="w-7 h-7 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
            </div>
            <p className="text-slate-400 text-sm">Начните консультацию!</p>
            <p className="text-slate-600 text-xs mt-1">Напишите ваш первый вопрос</p>
          </div>
        ) : (
          messages.map((msg, i) => {
            const isMe = msg.senderId === currentUser._id;
            return (
              <div
                key={i}
                className={`flex gap-2 ${isMe ? 'flex-row-reverse' : 'flex-row'}`}
                id={`msg-${i}`}
              >
                {!isMe && (
                  <div className="w-7 h-7 rounded-full bg-gradient-to-br from-violet-400 to-pink-500 flex items-center justify-center text-xs font-bold text-white flex-shrink-0 mt-1">
                    {msg.senderName?.[0]?.toUpperCase()}
                  </div>
                )}
                <div className={`max-w-[75%] ${isMe ? 'items-end' : 'items-start'} flex flex-col`}>
                  <div
                    className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                      isMe
                        ? 'bg-gradient-to-br from-indigo-600 to-violet-600 text-white rounded-tr-sm'
                        : 'bg-slate-800 text-slate-200 rounded-tl-sm'
                    }`}
                  >
                    {msg.text}
                  </div>
                  <span className="text-xs text-slate-600 mt-1 px-1">{formatTime(msg.timestamp)}</span>
                </div>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <form
        onSubmit={handleSend}
        className="flex gap-2 px-4 py-3 border-t border-slate-800"
        id="chat-form"
      >
        <input
          id="chat-input"
          type="text"
          placeholder="Напишите сообщение…"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="input-field flex-1 py-2.5 text-sm"
          autoComplete="off"
        />
        <button
          id="send-message-btn"
          type="submit"
          disabled={!input.trim() || !connected}
          className="btn-primary py-2.5 px-4 disabled:opacity-40"
          aria-label="Отправить"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" />
          </svg>
        </button>
      </form>
    </div>
  );
};

export default ChatWindow;
