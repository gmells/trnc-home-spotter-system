import { useEffect, useState } from "react";
import axios from "axios";

/** A property's comments. Signed-in users can post; the server takes the author from the session. */
export default function Comments({ propertyId }) {
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");
  const [error, setError] = useState("");
  const [posting, setPosting] = useState(false);

  useEffect(() => {
    const fetchComments = async () => {
      try {
        const response = await axios.get(`/api/comment/property/${propertyId}`);
        setComments(response.data);
      } catch (err) {
        setError(err.response?.data?.message || "Could not load comments.");
      }
    };

    fetchComments();
  }, [propertyId]);

  const handlePostComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim() || posting) return;
    setPosting(true);
    try {
      const response = await axios.post(`/api/comment/create`, {
        message: newComment,
        propertyRef: propertyId,
      });
      setComments([...comments, response.data]);
      setNewComment("");
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Your comment was not posted. Try again.");
    } finally {
      setPosting(false);
    }
  };

  return (
    <div className="text-white">
      <h3>Comments</h3>

      {comments.length === 0 ? (
        <p>No comments yet.</p>
      ) : (
        <ul role="list" className="divide-y divide-gray-100">
          {comments.map((comment) => (
            <li key={comment._id} className="flex justify-between gap-x-6 py-5">
              <div className="flex min-w-0 gap-x-4">
                <img className="h-12 w-12 flex-none rounded-full bg-gray-50" src={comment.avatar} alt="" />
                <div className="min-w-0 flex-auto">
                  <p className="text-sm font-semibold leading-6 text-white whitespace-pre-wrap break-words">
                    {comment.message}
                  </p>
                  <p className="mt-1 truncate text-xs leading-5 text-white">{comment.username}</p>
                </div>
              </div>
              <div className="hidden shrink-0 sm:flex sm:flex-col sm:items-end">
                <p className="mt-1 text-xs leading-5 text-white">Posted on {comment.time}</p>
              </div>
            </li>
          ))}
        </ul>
      )}

      {error && (
        <p role="alert" className="text-red-400 mt-2">
          {error}
        </p>
      )}

      <form onSubmit={handlePostComment}>
        <div className="sm:col-span-2">
          <div className="mt-2.5">
            <textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Write your comment here..."
              aria-label="Your comment"
              rows="4"
              maxLength={2000}
              className="block w-full rounded-md border-0 px-3.5 py-2 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
            ></textarea>
          </div>
        </div>
        <div className="mt-10">
          <button
            type="submit"
            disabled={posting || !newComment.trim()}
            className="block w-full rounded-md bg-indigo-600 px-3.5 py-2.5 text-center text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          >
            {posting ? "Posting..." : "Post Comment"}
          </button>
        </div>
      </form>
    </div>
  );
}
