// React hooks for managing component lifecycle and state
import { useEffect, useState } from "react";

// Hook to read URL parameters (e.g. /chat/:id)
import { useParams } from "react-router";

// Custom hook that returns the authenticated user
import useAuthUser from "../hooks/useAuthUser";

// React Query hook for data fetching and caching
import { useQuery } from "@tanstack/react-query";

// API function that fetches Stream Chat user token from backend
import { getStreamToken } from "../lib/api";

// Stream Chat React UI components
import {
  Channel,
  ChannelHeader,
  Chat,
  MessageInput,
  MessageList,
  Thread,
  Window,
} from "stream-chat-react";

// Core Stream Chat client
import { StreamChat } from "stream-chat";

// Toast notifications
import toast from "react-hot-toast";

// Loader shown while chat initializes
import ChatLoader from "../components/ChatLoader";

// Button component to start a video call
import CallButton from "../components/CallButton";

// Stream API key loaded from environment variables
const STREAM_API_KEY = import.meta.env.VITE_STREAM_API_KEY;

const ChatPage = () => {
  // Extract target user ID from route params (/chat/:id)
  const { id: targetUserId } = useParams();

  // Holds the Stream Chat client instance
  const [chatClient, setChatClient] = useState(null);

  // Holds the active chat channel
  const [channel, setChannel] = useState(null);

  // Tracks loading state while chat initializes
  const [loading, setLoading] = useState(true);

  // Get the currently authenticated user
  const { authUser } = useAuthUser();

  // Fetch Stream Chat token using React Query
  const { data: tokenData } = useQuery({
    queryKey: ["streamToken"],   // cache key
    queryFn: getStreamToken,     // API function
    enabled: !!authUser,         // only run when user is logged in----authUser is available 
  });

  // Initialize Stream Chat when token and user are available
  useEffect(() => {
    const initChat = async () => {
      // Exit early if token or user is missing
      if (!tokenData?.token || !authUser) return;

      try {
        console.log("Initializing stream chat client...");

        // Create or reuse Stream Chat client instance
        const client = StreamChat.getInstance(STREAM_API_KEY);

        // Connect authenticated user to Stream Chat
        await client.connectUser(
          {
            id: authUser._id,           // unique user ID
            name: authUser.fullName,    // display name
            image: authUser.profilePic // avatar
          },
          tokenData.token               // Stream authentication token
        );

        // Create a deterministic channel ID (same for both users)
        const channelId = [authUser._id, targetUserId]
          .sort()
          .join("-");

        /*
          This guarantees:
          - If A starts chat with B → A-B
          - If B starts chat with A → A-B
          So both users share the same channel---using sort and join ---helps to stay on same channel
        */

        // Create or get an existing messaging channel
        const currChannel = client.channel("messaging", channelId, {   //here client is streamChat instance
          members: [authUser._id, targetUserId], // channel participants
        });

        // Start watching the channel (fetch messages, listen for updates)
        await currChannel.watch();

        // Save client and channel to state
        setChatClient(client);
        setChannel(currChannel);
      } catch (error) {
        // Log error and show user-friendly message
        console.error("Error initializing chat:", error);
        toast.error("Could not connect to chat. Please try again.");
      } finally {
        // Stop showing loader
        setLoading(false);
      }
    };

    // Run chat initialization
    initChat();
  }, [tokenData, authUser, targetUserId]);

  // Handler to start a video call
  const handleVideoCall = () => {
    if (!channel) return;

    // Create a shareable call URL
    const callUrl = `${window.location.origin}/call/${channel.id}`;  //widow.location.origin----helps to get current origin---followeed by rest of url

    // Send message with call link
    channel.sendMessage({
      text: `I've started a video call. Join me here: ${callUrl}`,
    });

    // Show success notification
    toast.success("Video call link sent successfully!");
  };

  // Show loader while chat is initializing
  if (loading || !chatClient || !channel) {
    return <ChatLoader />;
  }

  // Render chat UI
  return (
    <div className="h-[93vh]">
      {/* Provide chat client to Stream UI */}
      <Chat client={chatClient}>
        {/* Active chat channel */}
        <Channel channel={channel}>
          <div className="w-full relative">
            {/* Video call button */}
            <CallButton handleVideoCall={handleVideoCall} />

            {/* Main chat window */}
            <Window>
              <ChannelHeader />  {/* Chat header */}
              <MessageList />    {/* Messages */}
              <MessageInput focus /> {/* Input box */}
            </Window>
          </div>

          {/* Threaded message replies */}
          <Thread />
        </Channel>
      </Chat>
    </div>
  );
};

export default ChatPage;
