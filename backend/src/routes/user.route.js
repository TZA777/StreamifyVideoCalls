import express from "express";
import { protectRoute } from "../middelware/auth.middelware.js"; //used for proctecting routes
import {
  //importing user activities from  user.controller.js
  getRecommendedUsers,
  getMyFriends,
  sendFriendRequest,
  acceptFriendRequest,
  getFriendRequests,
  getOutgoingFriendReqs,
} from "../controllers/user.controller.js";

const router = express.Router();

// apply  middleware to all routes----as a  pre CHECK
router.use(protectRoute);

router.get("/", getRecommendedUsers);
router.get("/friends", getMyFriends);

router.post("/friend-request/:id", sendFriendRequest);  //:id refer to recipient id
router.put("/friend-request/:id/accept", acceptFriendRequest); //:id refer to FriendRequest id

router.get("/friend-requests", getFriendRequests); //incomming request
router.get("/outgoing-friend-requests", getOutgoingFriendReqs); //outgoing request

export default router;
