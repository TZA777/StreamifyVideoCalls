// Import React Query hooks for fetching, caching, and mutating server data
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

// Import React hooks for state and lifecycle effects
import { useEffect, useState } from "react";

// Import backend API functions for friends and recommended users
import {
  getOutgoingFriendReqs, // Fetch friend requests the user has sent
  getRecommendedUsers, // Fetch recommended users to connect with
  getUserFriends, // Fetch the list of current friends
  sendFriendRequest, // Send a friend request to another user
} from "../lib/api";

// Import React Router's Link component for client-side navigation
import { Link } from "react-router";

// Import icons from Lucide React for UI elements
import {
  CheckCircleIcon,
  MapPinIcon,
  UserPlusIcon,
  UsersIcon,
} from "lucide-react";

// Import a utility function to capitalize strings
import { capitialize } from "../lib/utils";

// Import reusable components for displaying friends and flags
import FriendCard, { getLanguageFlag } from "../components/FriendCard";
import NoFriendsFound from "../components/NoFriendsFound";

/**
 * HomePage component displays:
 * 1. User's current friends
 * 2. Recommended users to connect with (language exchange partners)
 */
const HomePage = () => {
  // Access React Query's client to manage cache and invalidate queries
  const queryClient = useQueryClient();

  // Local state to track the IDs of users we have already sent friend requests to
  // Using a Set allows fast O(1) lookup
  const [outgoingRequestsIds, setOutgoingRequestsIds] = useState(new Set());

  /**
   * Fetch the current friends of the logged-in user
   * - queryKey: unique key to cache and identify this query in React Query
   * - queryFn: function to fetch the data
   * - data: destructured and defaulted to empty array to avoid undefined errors
   * - isLoading: boolean indicating whether the query is still fetching
   */
  const { data: friends = [], isLoading: loadingFriends } = useQuery({
    queryKey: ["friends"], // Cache key for friends
    queryFn: getUserFriends, // API call to fetch friends
  });

  /**
   * Fetch recommended users for the logged-in user
   * - Recommended users are potential new language partners
   */
  const { data: recommendedUsers = [], isLoading: loadingUsers } = useQuery({
    queryKey: ["users"], // Cache key for recommended users
    queryFn: getRecommendedUsers, // API call to fetch recommended users
  });

  /**
   * Fetch outgoing friend requests
   * - Used to prevent sending duplicate friend requests
   */
  const { data: outgoingFriendReqs } = useQuery({
    queryKey: ["outgoingFriendReqs"], // Cache key for outgoing requests
    queryFn: getOutgoingFriendReqs, // API call
  });

  /**
   * Create a mutation to send a friend request
   * - mutate: function to trigger the API call
   * - isPending: indicates if mutation is currently in progress
   */
  const { mutate: sendRequestMutation, isPending } = useMutation({
    mutationFn: sendFriendRequest, // API function to send a request

    // onSuccess callback runs after mutation succeeds
    // Invalidate outgoingFriendReqs query so UI updates automatically
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["outgoingFriendReqs"] }),
  });

  /**
   * Update local state whenever outgoingFriendReqs changes
   * - Converts the array of outgoing requests to a Set of recipient IDs
   * - Allows O(1) lookup to check if a friend request has been sent
   */
  useEffect(() => {
    const outgoingIds = new Set(); // Temporary Set to store IDs

    // If there are outgoing requests, extract recipient IDs
    if (outgoingFriendReqs && outgoingFriendReqs.length > 0) {
      outgoingFriendReqs.forEach((req) => {
        outgoingIds.add(req.recipient._id);
      });

      // Update the state with the new Set
      setOutgoingRequestsIds(outgoingIds);
    }
  }, [outgoingFriendReqs]); // Dependency array ensures this runs whenever outgoingFriendReqs changes

  // ===================== JSX Render =====================
  return (
    <div className="p-4 sm:p-6 lg:p-8">
      {/* Container to center content and add spacing */}
      <div className="container mx-auto space-y-10">
        {/* ========== Friends Section Header ========== */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Your Friends
          </h2>

          {/* Link to notifications page */}
          <Link to="/notifications" className="btn btn-outline btn-sm">
            <UsersIcon className="mr-2 size-4" />
            Friend Requests
          </Link>
        </div>

        {/* ================= Friends List ================= */}
        {loadingFriends ? (
          // Show spinner while friends are loading
          <div className="flex justify-center py-12">
            <span className="loading loading-spinner loading-lg" />
          </div>
        ) : friends.length === 0 ? (
          // Show placeholder if user has no friends
          <NoFriendsFound />
        ) : (
          // Display grid of FriendCard components
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {friends.map((friend) => (
              <FriendCard key={friend._id} friend={friend} />
            ))}
          </div>
        )}

        {/* ========== Recommended Users Section ========== */}
        <section>
          {/* Header */}
          <div className="mb-6 sm:mb-8">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                  Meet New Learners
                </h2>
                <p className="opacity-70">
                  Discover perfect language exchange partners based on your
                  profile
                </p>
              </div>
            </div>
          </div>

          {loadingUsers ? (
            // Spinner while recommended users are loading
            <div className="flex justify-center py-12">
              <span className="loading loading-spinner loading-lg" />
            </div>
          ) : recommendedUsers.length === 0 ? (
            // Fallback if no recommended users
            <div className="card bg-base-200 p-6 text-center">
              <h3 className="font-semibold text-lg mb-2">
                No recommendations available
              </h3>
              <p className="text-base-content opacity-70">
                Check back later for new language partners!
              </p>
            </div>
          ) : (
            // Grid of recommended users
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {recommendedUsers.map((user) => {
                // Check if a friend request has already been sent to this user
                const hasRequestBeenSent = outgoingRequestsIds.has(user._id);

                return (
                  <div
                    key={user._id}
                    className="card bg-base-200 hover:shadow-lg transition-all duration-300"
                  >
                    <div className="card-body p-5 space-y-4">
                      {/* User avatar and info */}
                      <div className="flex items-center gap-3">
                        <div className="avatar size-16 rounded-full">
                          <img src={user.profilePicture} alt={user.fullName} />
                        </div>

                        <div>
                          <h3 className="font-semibold text-lg">
                            {user.fullName}
                          </h3>
                          {user.location && (
                            <div className="flex items-center text-xs opacity-70 mt-1">
                              <MapPinIcon className="size-3 mr-1" />
                              {user.location}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Languages with flags */}
                      <div className="flex flex-wrap gap-1.5">
                        <span className="badge badge-secondary">
                          {getLanguageFlag(user.nativeLanguage)}
                          Native: {capitialize(user.nativeLanguage)}
                        </span>
                        <span className="badge badge-outline">
                          {getLanguageFlag(user.learningLanguage)}
                          Learning: {capitialize(user.learningLanguage)}
                        </span>
                      </div>

                      {/* Optional bio */}
                      {user.bio && (
                        <p className="text-sm opacity-70">{user.bio}</p>
                      )}

                      {/* Action button to send friend request */}
                      <button
                        className={`btn w-full mt-2 ${
                          hasRequestBeenSent ? "btn-disabled" : "btn-primary"
                        }`}
                        onClick={() => sendRequestMutation(user._id)}
                        disabled={hasRequestBeenSent || isPending}
                      >
                        {hasRequestBeenSent ? (
                          <>
                            <CheckCircleIcon className="size-4 mr-2" />
                            Request Sent
                          </>
                        ) : (
                          <>
                            <UserPlusIcon className="size-4 mr-2" />
                            Send Friend Request
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

// Export the component so it can be used in App.jsx
export default HomePage;
