import { GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { auth, db } from "./firebase";
import { toast } from "react-toastify";
import { setDoc, doc } from "firebase/firestore";
import googleImg from "../google.png";

function SignInwithGoogle() {
  function googleLogin() {
    const provider = new GoogleAuthProvider();
    signInWithPopup(auth, provider).then(async (result) => {
      console.log(result);
      const user = result.user;
      if (result.user) {
        await setDoc(
          doc(db, "Users", user.uid),
          {
            email: user.email,
            firstName: user.displayName,
            lastName: ""
          },
          { merge: true }
        );
        toast.success("User logged in Successfully", {
          position: "top-center",
        });
        // route to /profile so RoleRedirect decides which dashboard to open
        window.location.href = "/profile";
      }
    });
  }
  return (
    <div>
      <p className="continue-p">--Or continue with--</p>
      <div
        style={{ display: "flex", justifyContent: "center", cursor: "pointer" }}
        onClick={googleLogin}
      >
        <img src={googleImg} width="60%" alt="Sign in with Google" />
      </div>
    </div>
  );
}
export default SignInwithGoogle;