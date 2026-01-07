// React hook for local component state
import { useState } from "react";

// Custom hook that returns the currently logged-in user
import useAuthUser from "../hooks/useAuthUser";

// React Query hooks
import { useMutation, useQueryClient } from "@tanstack/react-query";

// Toast notifications
import toast from "react-hot-toast";

// API function that sends onboarding data to backend
import { completeOnboarding } from "../lib/api";

// Icons
import {
  LoaderIcon,
  MapPinIcon,
  ShipWheelIcon,
  ShuffleIcon,
  Camera,
} from "lucide-react";

// List of supported languages
import { LANGUAGES } from "../constants/constants";

const OnboardingPage = () => {
  // ----------------------------------
  // 1️⃣ Get logged-in user info
  // ----------------------------------
  // authUser comes from React Query cache
  // (usually fetched from /api/auth/me)
  const { authUser } = useAuthUser();

  // ----------------------------------
  // 2️⃣ Access React Query cache
  // ----------------------------------
  // Used to invalidate queries after success
  const queryClient = useQueryClient();

  // ----------------------------------
  // 3️⃣ Local form state
  // ----------------------------------
  // Pre-fill form using existing user data (if available)
  const [formState, setFormState] = useState({
    fullName: authUser?.fullName || "",
    bio: authUser?.bio || "",
    nativeLanguage: authUser?.nativeLanguage || "",
    learningLanguage: authUser?.learningLanguage || "",
    location: authUser?.location || "",
    profilePic: authUser?.profilePic || "",
  });

  // ----------------------------------
  // 4️⃣ Mutation: complete onboarding
  // ----------------------------------
  const {
    mutate: onboardingMutation, // function to trigger mutation
    isPending,                  // true while request is in progress
  } = useMutation({
    // Function that sends form data to backend
    mutationFn: completeOnboarding,

    // Runs when onboarding succeeds
    onSuccess: () => {
      toast.success("Profile onboarded successfully");

      // Invalidate authUser query so updated data is refetched
      queryClient.invalidateQueries({ queryKey: ["authUser"] });
    },

    // Runs when onboarding fails
    onError: (error) => {
      toast.error(error.response.data.message);
    },
  });

  // ----------------------------------
  // 5️⃣ Handle form submission
  // ----------------------------------
  const handleSubmit = (e) => {
    e.preventDefault(); // prevent page refresh

    // Trigger mutation and send form data----user data entered in Onboarding form 
    onboardingMutation(formState);
  };

  // ----------------------------------
  // 6️⃣ Generate random avatar
  // ----------------------------------
  const handleRandomAvatar = () => {
    // Generate random number from 1–100
    const idx = Math.floor(Math.random() * 100) + 1;

    // Random avatar URL
    const randomAvatar = `https://avatar.iran.liara.run/public/${idx}.png`;

    // Update profilePic in form state
    setFormState({ ...formState, profilePic: randomAvatar });

    toast.success("Random profile picture generated!");
  };

  return (
    <div className="min-h-screen bg-base-100 flex items-center justify-center p-4">
      <div className="card bg-base-200 w-full max-w-3xl shadow-xl">
        <div className="card-body p-6 sm:p-8">

          {/* PAGE TITLE */}
          <h1 className="text-2xl sm:text-3xl font-bold text-center mb-6">
            Complete Your Profile
          </h1>

          {/* ----------------------------------
              ONBOARDING FORM
          ---------------------------------- */}
          <form onSubmit={handleSubmit} className="space-y-6">

            {/* PROFILE PICTURE */}
            <div className="flex flex-col items-center space-y-4">

              {/* IMAGE PREVIEW */}
              <div className="size-32 rounded-full bg-base-300 overflow-hidden">
                {formState.profilePic ? (
                  <img
                    src={formState.profilePic}
                    alt="Profile Preview"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="flex items-center justify-center h-full">
                    <Camera className="size-12 opacity-40" />
                  </div>
                )}
              </div>

              {/* RANDOM AVATAR BUTTON */}
              <button
                type="button"
                onClick={handleRandomAvatar}
                className="btn btn-accent"
              >
                <ShuffleIcon className="size-4 mr-2" />
                Generate Random Avatar
              </button>
            </div>

            {/* FULL NAME */}
            <div className="form-control">
              <label className="label">
                <span className="label-text">Full Name</span>
              </label>
              <input
                type="text"
                value={formState.fullName}
                onChange={(e) =>
                  setFormState({ ...formState, fullName: e.target.value })
                }
                className="input input-bordered w-full"
                placeholder="Your full name"
              />
            </div>

            {/* BIO */}
            <div className="form-control">
              <label className="label">
                <span className="label-text">Bio</span>
              </label>
              <textarea
                value={formState.bio}
                onChange={(e) =>
                  setFormState({ ...formState, bio: e.target.value })
                }
                className="textarea textarea-bordered h-24"
                placeholder="Tell others about yourself"
              />
            </div>

            {/* LANGUAGE SELECTORS */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

              {/* NATIVE LANGUAGE */}
              <select
                value={formState.nativeLanguage}
                onChange={(e) =>
                  setFormState({ ...formState, nativeLanguage: e.target.value })
                }
                className="select select-bordered w-full"
              >
                <option value="">Select your native language</option>
                {LANGUAGES.map((lang) => (
                  <option key={`native-${lang}`} value={lang.toLowerCase()}>
                    {lang}
                  </option>
                ))}
              </select>

              {/* LEARNING LANGUAGE */}
              <select
                value={formState.learningLanguage}
                onChange={(e) =>
                  setFormState({
                    ...formState,
                    learningLanguage: e.target.value,
                  })
                }
                className="select select-bordered w-full"
              >
                <option value="">Select language you're learning</option>
                {LANGUAGES.map((lang) => (
                  <option key={`learning-${lang}`} value={lang.toLowerCase()}>
                    {lang}
                  </option>
                ))}
              </select>
            </div>

            {/* LOCATION */}
            <div className="form-control relative">
              <MapPinIcon className="absolute left-3 top-1/2 -translate-y-1/2 opacity-70" />
              <input
                type="text"
                value={formState.location}
                onChange={(e) =>
                  setFormState({ ...formState, location: e.target.value })
                }
                className="input input-bordered w-full pl-10"
                placeholder="City, Country"
              />
            </div>

            {/* SUBMIT BUTTON */}
            <button
              className="btn btn-primary w-full"
              type="submit"
              disabled={isPending}
            >
              {!isPending ? (
                <>
                  <ShipWheelIcon className="size-5 mr-2" />
                  Complete Onboarding
                </>
              ) : (
                <>
                  <LoaderIcon className="animate-spin size-5 mr-2" />
                  Onboarding...
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default OnboardingPage;
