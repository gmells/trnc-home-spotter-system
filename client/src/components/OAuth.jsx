import { GoogleAuthProvider, getAuth, signInWithPopup } from "firebase/auth";
import { app } from "../firebase";
import { useDispatch } from "react-redux";
import { signInSuccess } from "../redux/user/userSlice";
import { useNavigate } from "react-router-dom";

export default function OAuth() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const handleGoogleClick = async () => {
    try {
      const provider = new GoogleAuthProvider();
      const auth = getAuth(app);

      const response = await signInWithPopup(auth, provider);

      const res = await fetch("/api/auth/google", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        // The server verifies this token with Google and takes the email from it.
        body: JSON.stringify({ idToken: await response.user.getIdToken() }),
      });

      const data = await res.json();
      if (data.success === false) {
        console.log("could not log in with google", data.message);
        return;
      }
      dispatch(signInSuccess(data));
      navigate("/");
    } catch (error) {
      console.log("could not log in with google", error);
    }
  };
  return (
    <button
      onClick={handleGoogleClick}
      type="button"
      className=" bg-blue-800 text-white p-3 rounded-lg uppercase hover:opacity-80"
    >
      Log in with google
    </button>
  );
}
