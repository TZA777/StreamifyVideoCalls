// Import Link component from react-router for client-side navigation
import { Link } from "react-router";

// Import a mapping constant that converts language names to country codes
// Example: { english: 'gb', french: 'fr', spanish: 'es' }
import { LANGUAGE_TO_FLAG } from "../constants/constants.jsx";

/**
 * FriendCard Component
 * Displays a single friend with:
 * 1. Avatar and name
 * 2. Native and learning languages with flags
 * 3. Link to chat with that friend
 *
 * @param {Object} friend - Friend object containing profilePic, fullName, _id, nativeLanguage, learningLanguage
 */
const FriendCard = ({ friend }) => {
  return (
    <div className="card bg-base-200 hover:shadow-md transition-shadow">
      {/* Outer card container */}
      {/* bg-base-200: sets background color from tailwind/daisyUI theme */}
      {/* hover:shadow-md: adds shadow on hover */}
      {/* transition-shadow: smooth transition when hovering */}

      <div className="card-body p-4">
        {/* Card content padding */}

        {/* ================= User Info ================= */}
        <div className="flex items-center gap-3 mb-3">
          {/* Flex container to arrange avatar and name horizontally */}
          {/* gap-3: adds spacing between avatar and name */}
          {/* mb-3: adds bottom margin */}

          <div className="avatar size-12">
            {/* Avatar container */}
            <img src={friend.profilePicture} alt={friend.fullName} />
            {/* Display profile picture */}
            {/* alt attribute for accessibility */}
          </div>

          {/* Friend's name */}
          <h3 className="font-semibold truncate">
            {/* font-semibold: bold text */}
            {/* truncate: ensures long names don’t overflow */}
            {friend.fullName}
          </h3>
        </div>

        {/* ================= Language Badges ================= */}
        <div className="flex flex-wrap gap-1.5 mb-3">
          {/* Flex wrap allows badges to wrap to the next line if needed */}
          {/* gap-1.5: spacing between badges */}
          {/* mb-3: bottom margin */}

          {/* Native Language Badge */}
          <span className="badge badge-secondary text-xs">
            {/* badge: styled pill component from DaisyUI */}
            {/* badge-secondary: secondary color style */}
            {/* text-xs: small text */}
            {getLanguageFlag(friend.nativeLanguage)}
            {/* Display flag icon */}
            Native: {friend.nativeLanguage}
          </span>

          {/* Learning Language Badge */}
          <span className="badge badge-outline text-xs">
            {/* badge-outline: outlined style */}
            {getLanguageFlag(friend.learningLanguage)}
            Learning: {friend.learningLanguage}
          </span>
        </div>

        {/* ================= Chat Button ================= */}
        <Link to={`/chat/${friend._id}`} className="btn btn-outline w-full">
          {/* Button linking to chat page with friend's ID */}
          {/* btn-outline: outlined button style */}
          {/* w-full: full width button */}
          Message
        </Link>
      </div>
    </div>
  );
};

// Export FriendCard component so it can be used in other files
export default FriendCard;

/**
 * getLanguageFlag Function
 * Returns a flag image element based on the language
 *
 * @param {string} language - The language name (e.g., "English", "French")
 * @returns JSX <img> element or null if language is not mapped
 */
export function getLanguageFlag(language) {
  // If no language is provided, return null
  if (!language) return null;

  // Convert language to lowercase to match LANGUAGE_TO_FLAG keys
  const langLower = language.toLowerCase();

  // Get corresponding country code from LANGUAGE_TO_FLAG constant
  const countryCode = LANGUAGE_TO_FLAG[langLower];

  if (countryCode) {
    // Return an image element for the flag
    return (
      <img
        src={`https://flagcdn.com/24x18/${countryCode}.png`}
        // Fetches 24x18px country flag image from flagcdn.com
        alt={`${langLower} flag`} // Alt text for accessibility
        className="h-3 mr-1 inline-block"
        // h-3: small height
        // mr-1: margin right
        // inline-block: makes it inline with text
      />
    );
  }

  // If language is not in the mapping, return null (no flag)
  return null;
}
