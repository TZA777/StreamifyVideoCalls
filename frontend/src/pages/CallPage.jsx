// React hooks for lifecycle and state management
import { useEffect, useState } from "react";

// React Router hooks for navigation and URL params
import { useNavigate, useParams } from "react-router";

// Custom hook that returns authenticated user info
import useAuthUser from "../hooks/useAuthUser";

// React Query hook for fetching async data
import { useQuery } from "@tanstack/react-query";

// API function that retrieves Stream token from backend
import { getStreamToken } from "../lib/api";

// Stream Video SDK components and hooks
import {
  StreamVideo,            // Provides video client context
  StreamVideoClient,      // Core video client
  StreamCall,             // Call context provider
  CallControls,           // Mute, camera, leave buttons
  SpeakerLayout,          // Video layout for participants
  StreamTheme,            // Default Stream UI theme
  CallingState,           // Enum representing call states
  useCallStateHooks,      // Hooks to read call state
} from "@stream-io/video-react-sdk"; //install npm package

// Stream Video SDK default styles
import "@stream-io/video-react-sdk/dist/css/styles.css";

// Toast notifications
import toast from "react-hot-toast";

// Loader component while page initializes
import PageLoader from "../components/PageLoader";

// Stream API key from environment variables
const STREAM_API_KEY = import.meta.env.VITE_STREAM_API_KEY;

const CallPage = () => {
  // Get call ID from URL: /call/:id
  const { id: callId } = useParams();

  // Holds Stream Video client instance
  const [client, setClient] = useState(null);

  // Holds the active call instance
  const [call, setCall] = useState(null);

  // Tracks connection status while joining call
  const [isConnecting, setIsConnecting] = useState(true);

  // Get authenticated user and loading state
  const { authUser, isLoading } = useAuthUser();

  // Fetch Stream authentication token
  const { data: tokenData } = useQuery({
    queryKey: ["streamToken"], // cache key
    queryFn: getStreamToken,   // backend API call
    enabled: !!authUser,       // only run when user exists
  });

  // Initialize video call when dependencies are ready
  useEffect(() => {
    const initCall = async () => {
      // Exit if required data is missing
      if (!tokenData?.token || !authUser || !callId) return;

      try {
        console.log("Initializing Stream video client...");

        // Prepare user object for Stream Video
        const user = {
          id: authUser._id,           // unique user ID
          name: authUser.fullName,    // display name
          image: authUser.profilePic // avatar image
        };

        // Create Stream Video client
        const videoClient = new StreamVideoClient({
          apiKey: STREAM_API_KEY, // Stream API key
          user,                   // logged-in user
          token: tokenData.token, // authentication token
        });

        // Create or retrieve call instance
        const callInstance = videoClient.call("default", callId);

        // Join the call (create it if it doesn’t exist)
        await callInstance.join({ create: true });

        console.log("Joined call successfully");

        // Save client and call in state
        setClient(videoClient);
        setCall(callInstance);
      } catch (error) {
        // Handle connection errors
        console.error("Error joining call:", error);
        toast.error("Could not join the call. Please try again.");
      } finally {
        // Stop showing loader
        setIsConnecting(false);
      }
    };

    // Start call initialization
    initCall();
  }, [tokenData, authUser, callId]);

  // Show loader while user or call is initializing
  if (isLoading || isConnecting) return <PageLoader />;

  return (
    <div className="h-screen flex flex-col items-center justify-center">
      <div className="relative">
        {/* Render video UI only when client and call exist */}
        {client && call ? (
          <StreamVideo client={client}>
            <StreamCall call={call}>
              <CallContent />
            </StreamCall>
          </StreamVideo>
        ) : (
          // Fallback UI if initialization fails
          <div className="flex items-center justify-center h-full">
            <p>Could not initialize call. Please refresh or try again later.</p>
          </div>
        )}
      </div>
    </div>
  );
};

// Component responsible for rendering call UI
const CallContent = () => {
  // Get hook for reading call state
  const { useCallCallingState } = useCallStateHooks();

  // Current call state (JOINING, JOINED, LEFT, etc.)
  const callingState = useCallCallingState();

  // Hook for programmatic navigation
  const navigate = useNavigate();

  // Redirect user when they leave the call
  if (callingState === CallingState.LEFT) {
    navigate("/");
    return null;
  }

  return (
    <StreamTheme>
      {/* Displays participants in speaker view */}
      <SpeakerLayout />

      {/* Call controls (mute, camera, leave) */}
      <CallControls />
    </StreamTheme>
  );
};

export default CallPage;
