import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import axios from "axios";
import { useSelector } from "react-redux";

// New messages show up without a refresh: the chat is fetched again every few seconds.
const POLL_MS = 5000;

function ViewChat() {
  const { chatId } = useParams();
  const [chat, setChat] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const { currentUser } = useSelector((state) => state.user);
  const bottom = useRef(null);

  const fetchChat = useCallback(async () => {
    try {
      const response = await axios.get(`/api/chat/${chatId}`);
      setChat(response.data);
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Could not load this chat.");
    }
  }, [chatId]);

  useEffect(() => {
    fetchChat();
    const timer = setInterval(fetchChat, POLL_MS);
    return () => clearInterval(timer);
  }, [fetchChat]);

  const count = chat?.messages?.length ?? 0;
  useEffect(() => {
    bottom.current?.scrollIntoView({ block: "end" });
  }, [count]);

  const sendMessage = async () => {
    const content = message.trim();
    if (!content || sending) return;
    setSending(true);
    try {
      const response = await axios.post(`/api/chat/${chatId}/message`, { content });
      setChat(response.data);
      setMessage("");
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Your message was not sent. Try again.");
    } finally {
      setSending(false);
    }
  };

  const other = chat?.participants?.find((p) => p._id !== currentUser._id);

  return (
    <div className="flex h-screen antialiased text-gray-800">
      <div className="flex flex-col flex-auto h-full p-6">
        <div className="flex flex-col flex-auto flex-shrink-0 rounded-2xl bg-gray-100 h-full p-4">
          <div className="flex items-center gap-3 mb-3">
            <Link to="/chats" className="text-blue-600 hover:underline">
              &larr; All chats
            </Link>
            {chat && (
              <h1 className="font-semibold">
                {other?.username ?? "Chat"}
                {chat.property?.name && (
                  <span className="font-normal text-gray-500">
                    {" "}
                    about{" "}
                    <Link to={`/property/${chat.property._id}`} className="underline">
                      {chat.property.name}
                    </Link>
                  </span>
                )}
              </h1>
            )}
          </div>
          {error && (
            <p role="alert" className="text-red-700 mb-2">
              {error}
            </p>
          )}
          <div className="flex flex-col h-full overflow-x-auto mb-4">
            <div className="flex flex-col h-full">
              <div className="grid grid-cols-12 gap-y-2" aria-live="polite">
                {chat && count === 0 && (
                  <p className="col-span-12 text-gray-500">No messages yet. Say hello.</p>
                )}
                {chat?.messages?.map((msg) => {
                  // sender is populated on the chat, so compare its id.
                  const isSender = String(msg.sender?._id ?? msg.sender) === currentUser._id;
                  return (
                    <div
                      key={msg._id}
                      className={`${isSender ? "col-start-6 col-end-13" : "col-start-1 col-end-8"} p-3 rounded-lg`}
                    >
                      <div className={`flex flex-row items-center ${isSender ? "justify-end" : ""}`}>
                        <div
                          className={`relative ml-3 text-sm py-2 px-4 shadow rounded-xl ${
                            isSender ? "bg-blue-500 text-white" : "bg-gray-200 text-gray-700"
                          }`}
                        >
                          <div className="whitespace-pre-wrap break-words">{msg.content}</div>
                          <div className={`text-[10px] mt-1 ${isSender ? "text-blue-100" : "text-gray-500"}`}>
                            {new Date(msg.timestamp).toLocaleString()}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
                <div ref={bottom} />
              </div>
            </div>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
          >
            <div className="flex flex-row items-center h-16 rounded-xl bg-white w-full px-4">
              <div className="flex-grow ml-4">
                <div className="relative w-full">
                  <input
                    type="text"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full border rounded-xl p-4"
                    placeholder="Type your message..."
                    aria-label="Message"
                    maxLength={2000}
                  />
                </div>
              </div>
              <div className="ml-4">
                <button
                  type="submit"
                  disabled={sending || !message.trim()}
                  className="flex items-center justify-center bg-blue-500 hover:bg-blue-600 disabled:opacity-60 text-white font-bold py-2 px-4 rounded-lg"
                >
                  {sending ? "Sending..." : "Send"}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default ViewChat;
