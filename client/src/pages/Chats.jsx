import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { useSelector } from "react-redux";

/** The signed-in user's private chats with landlords and tenants, most recent first. */
export default function Chats() {
  const { currentUser } = useSelector((state) => state.user);
  const [chats, setChats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    axios
      .get("/api/chat")
      .then((res) => setChats(res.data))
      .catch((err) => setError(err.response?.data?.message || "Could not load your chats."));
  }, []);

  return (
    <main className="p-3 max-w-2xl mx-auto text-white min-h-screen">
      <h1 className="text-3xl font-semibold text-center my-7">My chats</h1>
      {error && (
        <p role="alert" className="text-red-500">
          {error}
        </p>
      )}
      {!chats && !error && <p className="text-center">Loading...</p>}
      {chats && chats.length === 0 && (
        <p className="text-center text-slate-300">
          No chats yet. Open a property and choose &quot;Chat with landlord&quot; to start one.
        </p>
      )}
      <ul className="flex flex-col gap-3">
        {chats?.map((chat) => {
          const other = chat.participants.find((p) => p._id !== currentUser._id);
          const last = chat.messages?.[0];
          return (
            <li key={chat._id}>
              <Link
                to={`/viewchat/${chat._id}`}
                className="flex gap-3 items-center border border-slate-600 rounded-lg p-3 hover:bg-slate-800"
              >
                {other?.avatar && (
                  <img src={other.avatar} alt="" className="h-10 w-10 rounded-full object-cover" />
                )}
                <div className="min-w-0 flex-1">
                  <p className="font-semibold truncate">
                    {other?.username ?? "Deleted user"}
                    {chat.property?.name && (
                      <span className="font-normal text-slate-400"> · {chat.property.name}</span>
                    )}
                  </p>
                  <p className="text-sm text-slate-400 truncate">{last ? last.content : "No messages yet"}</p>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
