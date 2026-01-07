import { useState } from "react";
import { ShipWheelIcon } from "lucide-react";
import { Link } from "react-router";


import { useMutation, useQueryClient } from "@tanstack/react-query";
import { signup } from "../lib/api"; // function that sends signup request to backend

const SignUpPage = () => {
  // -----------------------------
  // 1️⃣ Local state for form data
  // -----------------------------
  // We store user input (controlled inputs)
  const [signupData, setSignupData] = useState({
    fullName: "",
    email: "",
    password: "",
  });

  // ------------------------------------
  // 2️⃣ Access the React Query cache
  // ------------------------------------
  // queryClient lets us manually control cached queries
  // (invalidate, refetch, etc.)
  const queryClient = useQueryClient();

  // ------------------------------------
  // 3️⃣ Mutation: signup user
  // ------------------------------------
  const {
    mutate: signupMutation, // function to trigger the mutation
    isPending,              // true while request is running
    error,                  // error returned from the mutation
  } = useMutation({
    // --------------------------------
    // mutationFn = function that
    // changes server data (POST)
    // --------------------------------
    mutationFn: signup,

    // --------------------------------
    // onSuccess runs when signup
    // request succeeds
    // --------------------------------
    onSuccess: () => {
      // Invalidate authUser query so it refetches
      // This keeps the app in sync (user is now logged in)
      queryClient.invalidateQueries({ queryKey: ["authUser"] });
    },
    //we can use onError: and lot more----check out
  });

  // ------------------------------------
  // 4️⃣ Form submit handler
  // ------------------------------------
  const handleSignup = (e) => {
    e.preventDefault(); // prevent page refresh

    // Trigger the mutation and send form data
    signupMutation(signupData);
  };

  return (
    <div
      className="h-screen flex items-center justify-center p-4 sm:p-6 md:p-8" data-theme="forest"
    >
      <div className="border border-primary/25 flex flex-col lg:flex-row w-full max-w-5xl mx-auto bg-base-100 rounded-xl shadow-lg overflow-hidden">
        
        {/* ===============================
            LEFT SIDE: SIGNUP FORM
        =============================== */}
        <div className="w-full lg:w-1/2 p-4 sm:p-8 flex flex-col">

          {/* LOGO */}
          <div className="mb-4 flex items-center justify-start gap-2">
            <ShipWheelIcon className="size-9 text-primary" />
            <span className="text-3xl font-bold font-mono bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary tracking-wider">
              Streamify
            </span>
          </div>

          {/* --------------------------------
              5️⃣ Error handling
              --------------------------------
              If mutation fails, error will exist
          */}
          {error && (
            <div className="alert alert-error mb-4">
              <span>{error.response?.data?.message}</span>
            </div>
          )}
          {console.log(error)}

          <form onSubmit={handleSignup}>
            <div className="space-y-4">

              <div>
                <h2 className="text-xl font-semibold">Create an Account</h2>
                <p className="text-sm opacity-70">
                  Join Streamify and start your language learning adventure!
                </p>
              </div>

              {/* FULL NAME */}
              <div className="form-control w-full">
                <label className="label">
                  <span className="label-text">Full Name</span>
                </label>
                <input
                  type="text"
                  placeholder="John Doe"
                  className="input input-bordered w-full"
                  value={signupData.fullName}
                  // Update only fullName in state
                  onChange={(e) =>
                    setSignupData({
                      ...signupData,
                      fullName: e.target.value,
                    })
                  }
                  required
                />
              </div>

              {/* EMAIL */}
              <div className="form-control w-full">
                <label className="label">
                  <span className="label-text">Email</span>
                </label>
                <input
                  type="email"
                  placeholder="john@gmail.com"
                  className="input input-bordered w-full"
                  value={signupData.email}
                  onChange={(e) =>
                    setSignupData({
                      ...signupData,
                      email: e.target.value,
                    })
                  }
                  required
                />
              </div>

              {/* PASSWORD */}
              <div className="form-control w-full">
                <label className="label">
                  <span className="label-text">Password</span>
                </label>
                <input
                  type="password"
                  placeholder="********"
                  className="input input-bordered w-full"
                  value={signupData.password}
                  onChange={(e) =>
                    setSignupData({
                      ...signupData,
                      password: e.target.value,
                    })
                  }
                  required
                />
                <p className="text-xs opacity-70 mt-1">
                  Password must be at least 6 characters long
                </p>
              </div>

              {/* SUBMIT BUTTON */}
              <button className="btn btn-primary w-full" type="submit">
                {/* --------------------------------
                    6️⃣ Loading state
                    --------------------------------
                    isPending = mutation in progress
                */}
                {isPending ? (
                  <>
                    <span className="loading loading-spinner loading-xs"></span>
                    Loading...
                  </>
                ) : (
                  "Create Account"
                )}
              </button>

              <div className="text-center mt-4">
                <p className="text-sm">
                  Already have an account?{" "}
                  <Link to="/login" className="text-primary hover:underline">
                    Sign in
                  </Link>
                </p>
              </div>

            </div>
          </form>
        </div>

        {/* ===============================
            RIGHT SIDE: IMAGE
        =============================== */}
        <div className="hidden lg:flex w-full lg:w-1/2 bg-primary/10 items-center justify-center">
          <div className="max-w-md p-8">
            <img src="/Vcall.png" alt="Illustration" />
          </div>
        </div>

      </div>
    </div>
  );
};

export default SignUpPage;
