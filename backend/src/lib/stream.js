import { StreamChat } from "stream-chat";
import "dotenv/config";

//accessing stream api and stream secret
const api_key = process.env.STREAM_API_KEY;
const api_secret = process.env.STREAM_API_SECRET;

if (!api_key || !api_secret) {
  console.error("stream api or stream secret are missing");
}

//Creates a StreamChat client instance using API key + secret.
const streamClient = StreamChat.getInstance(api_key, api_secret);

//Upsert (create/update) Stream User
export const upsertStreamUser = async (userData) => {
  try {
    let streamuser = await streamClient.upsertUser(userData);
    return streamuser;
  } catch (error) {
    console.error("error upserding stream user ", error);
    throw error;
  }
};

//generate stream token-----what it acutally contains ---stream token
export const generateStreamToken = (userId) => {
  try {
    // ensure userId is a string
    const userIdStr = userId.toString();
    return streamClient.createToken(userIdStr);
  } catch (error) {
    console.error("Error generating Stream token:", error);
  }
};
