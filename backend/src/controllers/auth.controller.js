import { upsertStreamUser } from "../lib/stream.js";
import User from "../models/User.js";
import jwt from "jsonwebtoken";

//SIGNUP
export async function signup(req, res) {
  // res.send("Hello from signup");

  const { fullName, email, password } = req.body; //to deconstruct the req body we need to use body-parser middleware in server.js--------app.use(express.json())

  try {
    //check if all fields are provided
    if (!fullName || !email || !password) {
      return res
        .status(400)
        .json({ message: "Please provide all required fields" });
    }

    //check if password is at least 6 characters
    if (password.length < 6) {
      return res
        .status(400)
        .json({ message: "Password must be at least 6 characters" });
    }

    //email format validation using regex
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: "Please provide a valid email" });
    }

    //check user already exists in database
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res
        .status(400)
        .json({ message: "User with this email already exists" });
    }

    //create new avatar url using avatar placeholder
    const idx = Math.floor(Math.random() * 100) + 1; //random number between 0-100
    const randomAvatar = `https://avatar.iran.liara.run/public/${idx}.png`;

    //create new user
    const newUser = await User.create({
      email,
      fullName,
      password,
      profilePicture: randomAvatar,
    });

    //TO DO CREAT USER IN STREAM AS WELL---help in authentication which user can access chat or video call services
    try {
      let streamuser = await upsertStreamUser({
        id: newUser._id.toString(),
        name: newUser.fullName,
        image: newUser.profilePicture || "",
      });
      // console.log(streamuser);
      console.log(`Stream user created for ${newUser.fullName}`);
    } catch (error) {
      console.log("Error creating Stream user:", error);
    }

    //create JWT
    const token = jwt.sign({ id: newUser._id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    }); //payload, secretkey, options(where expiry is marked)

    //sending cookie
    res.cookie("jwt", token, {
      maxAge: 7 * 24 * 60 * 60 * 1000,
      httpOnly: true, //to prevent XSS attacks
      sameSite: "strict", //to prevent CSRF attacks
      secure: process.env.NODE_ENV === "production", //to set security in production
    });

    res.status(201).json({ success: true, user: newUser }); //newUser info is sent
  } catch (err) {
    console.error("Error in signup controller:", err);
    res.status(500).json({ message: "Server error" });
  }
}

//LOGIN
export async function login(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({ message: "provide all fields" });
    }

    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ message: "Invalid credentials" });

    const isPasswordCorrect = await user.matchPassword(password); //note matchPassword is a function defined in User model
    if (!isPasswordCorrect)
      res.status(401).json({ message: "Invalid credentials" });

    //if credentials are good we create JWT and pass it as cookie
    //create JWT
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    }); //payload, secretkey, options(where expiry is marked)

    //sending cookie
    res.cookie("jwt", token, {
      maxAge: 7 * 24 * 60 * 60 * 1000,
      httpOnly: true, //to prevent XSS attacks
      sameSite: "strict", //to prevent CSRF attacks
      secure: process.env.NODE_ENV === "production", //to set security in production
    });

    res.status(200).json({ success: true, user: user }); //user data is sent
  } catch (err) {
    console.error("Error in login ", err);
    res.status(500).json({ message: "Internal server error" });
  }
}

//LOGOUT
export function logout(req, res) {
  res.clearCookie("jwt");
  res.json({ success: true, message: "Logout succesfull" });
}

//ONBOARDING
export async function onboarding(req, res) {
  try {
    const userId = req.user._id;
    console.log(req.user);

    const { fullName, bio, nativeLanguage, learningLanguage, location } =req.body;

    if (
      !fullName ||
      !bio ||
      !nativeLanguage ||
      !learningLanguage ||
      !location
    ) {
      return res.status(400).json({
        message: "All fields are required",
        missingFields: [
          !fullName && "fullName",
          !bio && "bio",
          !nativeLanguage && "nativeLanguage",
          !learningLanguage && "learningLanguage",
          !location && "location",
        ].filter(Boolean),
      });
    }

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      {
        ...req.body,
        isOnboarded: true,
      },
      { new: true } //updated user is consoled/sent for further actions
    );

    if (!updatedUser)
      return res.status(404).json({ message: "User not found" });

    //updating onboarding info into stream---Note here we providing id of stream user, so update is made according to the same 
    try {
      await upsertStreamUser({
        id: updatedUser._id.toString(),
        name: updatedUser.fullName,
        image: updatedUser.profilePicture || "",
      });
      console.log(
        `Stream user updated after onboarding for ${updatedUser.fullName}`
      );
    } catch (streamError) {
      console.log(
        "Error updating Stream user during onboarding:",
        streamError.message
      );
    };


    res.status(200).json({ success: true, user: updatedUser });
  } catch (error) {
    console.error("Onboarding error:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
}
