// -----------------------------
// React imports
// -----------------------------
import { useState } from "react";

// Icons
import { ShipWheelIcon } from "lucide-react";

// React Router for navigation
import { Link } from "react-router";

// Custom hook that handles login logic using React Query
import useLogin from "../hooks/useLogin";

const LoginPage = () => {
  // ----------------------------------
  // 1️⃣ Local state for login form data
  // ----------------------------------
  // Controlled inputs for email & password
  const [loginData, setLoginData] = useState({
    email: "",
    password: "",
  });

  // ----------------------------------
  // 2️⃣ Login mutation (custom hook)
  // ----------------------------------
  // isPending → true while login request is in progress
  // error → error returned from backend (if any)
  // loginMutation → function to trigger login
  const { isPending, error, loginMutation } = useLogin();

  // ----------------------------------
  // 3️⃣ Form submit handler
  // ----------------------------------
  const handleLogin = (e) => {
    e.preventDefault(); // prevent page refresh

    // Trigger login mutation and send form data
    loginMutation(loginData);
  };

  return (
    // ----------------------------------
    // 4️⃣ Page container
    // ----------------------------------
    // h-screen → full viewport height
    // flex + center → center login card
    <div
      className="h-screen flex items-center justify-center p-4 sm:p-6 md:p-8"
      data-theme="forest"
    >
      {/* ----------------------------------
          Main card container
      ---------------------------------- */}
      <div className="border border-primary/25 flex flex-col lg:flex-row w-full max-w-5xl mx-auto bg-base-100 rounded-xl shadow-lg overflow-hidden">

        {/* ==============================
            LEFT SECTION: LOGIN FORM
        ============================== */}
        <div className="w-full lg:w-1/2 p-4 sm:p-8 flex flex-col">

          {/* LOGO / BRANDING */}
          <div className="mb-4 flex items-center gap-2">
            <ShipWheelIcon className="size-9 text-primary" />
            <span className="text-3xl font-bold font-mono bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary tracking-wider">
              Streamify
            </span>
          </div>

          {/* ----------------------------------
              5️⃣ Error handling
              ----------------------------------
              Display backend error message if login fails
          */}
          {error && (
            <div className="alert alert-error mb-4">
              <span>{error.response.data.message}</span>
            </div>
          )}

          {/* LOGIN FORM */}
          <form onSubmit={handleLogin} className="w-full">
            <div className="space-y-4">

              {/* FORM HEADER */}
              <div>
                <h2 className="text-xl font-semibold">Welcome Back</h2>
                <p className="text-sm opacity-70">
                  Sign in to your account to continue your language journey
                </p>
              </div>

              {/* EMAIL INPUT */}
              <div className="form-control w-full space-y-2">
                <label className="label">
                  <span className="label-text">Email</span>
                </label>
                <input
                  type="email"
                  placeholder="hello@example.com"
                  className="input input-bordered w-full"
                  value={loginData.email}
                  // Update email field in state
                  onChange={(e) =>
                    setLoginData({ ...loginData, email: e.target.value })
                  }
                  required
                />
              </div>

              {/* PASSWORD INPUT */}
              <div className="form-control w-full space-y-2">
                <label className="label">
                  <span className="label-text">Password</span>
                </label>
                <input
                  type="password"
                  placeholder="••••••••"
                  className="input input-bordered w-full"
                  value={loginData.password}
                  // Update password field in state
                  onChange={(e) =>
                    setLoginData({ ...loginData, password: e.target.value })
                  }
                  required
                />
              </div>

              {/* SUBMIT BUTTON */}
              <button
                type="submit"
                className="btn btn-primary w-full"
                disabled={isPending}
              >
                {/* ----------------------------------
                    6️⃣ Loading state
                    ----------------------------------
                    isPending = login request in progress
                */}
                {isPending ? (
                  <>
                    <span className="loading loading-spinner loading-xs"></span>
                    Signing in...
                  </>
                ) : (
                  "Sign In"
                )}
              </button>

              {/* SIGNUP REDIRECT */}
              <div className="text-center mt-4">
                <p className="text-sm">
                  Don't have an account?{" "}
                  <Link to="/signup" className="text-primary hover:underline">
                    Create one
                  </Link>
                </p>
              </div>
            </div>
          </form>
        </div>

        {/* ==============================
            RIGHT SECTION: IMAGE / INFO
        ============================== */}
        <div className="hidden lg:flex w-full lg:w-1/2 bg-primary/10 items-center justify-center">
          <div className="max-w-md p-8">

            {/* ILLUSTRATION */}
            <div className="relative aspect-square max-w-sm mx-auto">
              <img
                src="/Vcall.png"
                alt="Language connection illustration"
                className="w-full h-full"
              />
            </div>

            {/* TEXT CONTENT */}
            <div className="text-center space-y-3 mt-6">
              <h2 className="text-xl font-semibold">
                Connect with language partners worldwide
              </h2>
              <p className="opacity-70">
                Practice conversations, make friends, and improve your language
                skills together
              </p>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
};

export default LoginPage;
