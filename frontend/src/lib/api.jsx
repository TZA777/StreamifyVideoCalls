import axios from "axios";
import { axiosInstance } from "./axios";

export const signup = async (signupData) => {
  const response = await axiosInstance.post("/auth/signup", signupData, {
    withCredentials: true,
  });
  return response.data;
};

//getting user data
export const getAuthUser = async () => {
  try {
    const res = await axiosInstance.get("/auth/me"); //CORS error----=>in backend server import "cors" ----and app.use(cors());
    return res.data;
  } catch (error) {
    console.log("Error in getAuthUser" + error);
    return null; //help in redirecting to login page after logout----as val set to null----user is not Authenticated so ---redirected to login
  }
};

//complete onboarding function
export const completeOnboarding = async (userData) => {
  const response = await axiosInstance.post("/auth/onboarding", userData);
  return response.data;
};

//login function
export const login = async (loginInfo) => {
  const response = await axiosInstance.post("/auth/login", loginInfo);
  return response.data;
};

//logout function
export const logout = async () => {
  const response = await axiosInstance.post("/auth/logout");
  return response.data;
};

//get Recommended Users
export async function getRecommendedUsers() {
  const response = await axiosInstance.get("/users");
  return response.data;
}

//Get User Friends
export async function getUserFriends() {
  const response = await axiosInstance.get("/users/friends");
  console.log(" friends of user are ", response);
  return response.data;
}

//Get Outgoing Friend Requests
export async function getOutgoingFriendReqs() {
  const response = await axiosInstance.get("/users/outgoing-friend-requests");
  return response.data;
}

//send Friend Requests
export async function sendFriendRequest(userId) {
  const response = await axiosInstance.post(`/users/friend-request/${userId}`);
  return response.data;
}


//getFriendRequests
export async function getFriendRequests() {
  const response = await axiosInstance.get("/users/friend-requests");
  return response.data;
}

//acceptFriendRequests
export async function acceptFriendRequest(requestId) {
  const response = await axiosInstance.put(`/users/friend-request/${requestId}/accept`);
  return response.data;
}

//getStreamToken

export async function getStreamToken(){
  const response = await axiosInstance.get("/chat/token");
  return response.data;
}