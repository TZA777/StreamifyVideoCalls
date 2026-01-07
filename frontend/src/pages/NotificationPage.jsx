// Import React Query hooks:
// - useQuery → fetch & cache server data
// - useMutation → perform server-side actions (POST / PUT / DELETE)
// - useQueryClient → manually control the React Query cache
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

// Import backend API functions
// - getFriendRequests → fetch incoming + accepted friend requests
// - acceptFriendRequest → accept an incoming request
import { acceptFriendRequest, getFriendRequests } from "../lib/api";

// Import icons used in the UI
import {
  BellIcon,
  ClockIcon,
  MessageSquareIcon,
  UserCheckIcon,
} from "lucide-react";

// Component shown when there are no notifications
import NoNotificationsFound from "../components/NoNotificationsFound";

/**
 * NotificationsPage
 * -----------------
 * Shows:
 * 1. Incoming friend requests (user can accept them)
 * 2. Accepted friend requests (notifications that someone accepted your request)
 */
const NotificationsPage = () => {
  // Access React Query's cache controller
  const queryClient = useQueryClient();

  /**
   * Fetch all friend request–related notifications
   * Response shape (example):
   * {
   *   incomingReqs: [...],
   *   acceptedReqs: [...]
   * }
   */
  const { data: friendRequests, isLoading } = useQuery({
    queryKey: ["friendRequests"], // Cache key
    queryFn: getFriendRequests,   // API call
  });

  /**
   * Mutation to accept a friend request
   */
  const { mutate: acceptRequestMutation, isPending } = useMutation({
    mutationFn: acceptFriendRequest,

    // After successfully accepting a request
    onSuccess: () => {
      // Refresh notifications (incoming & accepted)
      queryClient.invalidateQueries({ queryKey: ["friendRequests"] }); //----Helps in adjusting friendRequests after accepting friend request

      // Refresh friends list so new friend appears immediately
      queryClient.invalidateQueries({ queryKey: ["friends"] }); //----Helps in adjusting friends after acceting 
    },
  });

  // Extract incoming requests safely
  // If friendRequests is undefined, fallback to empty array
  const incomingRequests = friendRequests?.incomingReqs || [];

  // Extract accepted request notifications safely
  const acceptedRequests = friendRequests?.acceptedReqs || [];

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      {/* Page container with max width */}
      <div className="container mx-auto max-w-4xl space-y-8">

        {/* Page title */}
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight mb-6">
          Notifications
        </h1>

        {/* Loading state while fetching notifications */}
        {isLoading ? (
          <div className="flex justify-center py-12">
            <span className="loading loading-spinner loading-lg"></span>
          </div>
        ) : (
          <>
            {/* ================= INCOMING FRIEND REQUESTS ================= */}
            {incomingRequests.length > 0 && (
              <section className="space-y-4">
                
                {/* Section heading */}
                <h2 className="text-xl font-semibold flex items-center gap-2">
                  <UserCheckIcon className="h-5 w-5 text-primary" />
                  Friend Requests

                  {/* Badge showing count of incoming requests */}
                  <span className="badge badge-primary ml-2">
                    {incomingRequests.length}
                  </span>
                </h2>

                {/* List of incoming requests */}
                <div className="space-y-3">
                  {incomingRequests.map((request) => (
                    <div
                      key={request._id}
                      className="card bg-base-200 shadow-sm hover:shadow-md transition-shadow"
                    >
                      <div className="card-body p-4">
                        <div className="flex items-center justify-between">

                          {/* Sender info */}
                          <div className="flex items-center gap-3">
                            <div className="avatar w-14 h-14 rounded-full bg-base-300">
                              {console.log(request)}
                              <img
                                src={request.sender.profilePicture}
                                alt={request.sender.fullName}
                              />
                            </div>

                            <div>
                              <h3 className="font-semibold">
                                {request.sender.fullName}
                              </h3>

                              {/* Language badges */}
                              <div className="flex flex-wrap gap-1.5 mt-1">
                                <span className="badge badge-secondary badge-sm">
                                  Native: {request.sender.nativeLanguage}
                                </span>
                                <span className="badge badge-outline badge-sm">
                                  Learning: {request.sender.learningLanguage}
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Accept button */}
                          <button
                            className="btn btn-primary btn-sm"
                            onClick={() => acceptRequestMutation(request._id)}
                            disabled={isPending}
                          >
                            Accept
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* ================= ACCEPTED REQUEST NOTIFICATIONS ================= */}
            {acceptedRequests.length > 0 && (
              <section className="space-y-4">
                
                {/* Section heading */}
                <h2 className="text-xl font-semibold flex items-center gap-2">
                  <BellIcon className="h-5 w-5 text-success" />
                  New Connections
                </h2>

                {/* List of accepted notifications */}
                <div className="space-y-3">
                  {acceptedRequests.map((notification) => (
                    <div
                      key={notification._id}
                      className="card bg-base-200 shadow-sm"
                    >
                      <div className="card-body p-4">
                        <div className="flex items-start gap-3">

                          {/* Recipient avatar */}
                          <div className="avatar mt-1 size-10 rounded-full">
                            <img
                              src={notification.recipient.profilePicture}
                              alt={notification.recipient.fullName}
                            />
                          </div>

                          {/* Notification text */}
                          <div className="flex-1">
                            <h3 className="font-semibold">
                              {notification.recipient.fullName}
                            </h3>

                            <p className="text-sm my-1">
                              {notification.recipient.fullName} accepted your friend request
                            </p>

                            <p className="text-xs flex items-center opacity-70">
                              <ClockIcon className="h-3 w-3 mr-1" />
                              Recently
                            </p>
                          </div>

                          {/* Status badge */}
                          <div className="badge badge-success">
                            <MessageSquareIcon className="h-3 w-3 mr-1" />
                            New Friend
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* ================= EMPTY STATE ================= */}
            {incomingRequests.length === 0 &&
              acceptedRequests.length === 0 && (
                <NoNotificationsFound />
              )}
          </>
        )}
      </div>
    </div>
  );
};

// Export page component
export default NotificationsPage;
