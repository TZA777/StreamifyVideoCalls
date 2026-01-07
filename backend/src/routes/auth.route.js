import express from 'express';
import { signup, login, logout, onboarding } from '../controllers/auth.controller.js';

import { protectRoute } from '../middelware/auth.middelware.js';

const router = express.Router();



//signup route
router.post('/signup', signup); 

//login route
router.post('/login', login);

//logout route
router.post('/logout', logout);

//onboarding route
router.post('/onboarding',protectRoute, onboarding);

// check if user is logged in
router.get('/me',protectRoute, (req,res)=>{
    res.status(200).json({success:true, user:req.user});
});
export default router;
