import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true, minlength: 6 },
    bio: { type: String, default: "" },
    profilePicture: { type: String, default: "" },
    nativeLanguage: { type: String, default: "" },
    learningLanguage: { type: String, default: "" },
    location: { type: String, default: "" },
    isOnboarded: { type: Boolean, default: false }, //this feilds tells whether user has completed onboarding or not and helps to redirect to chat page or onboarding page accordingly
    friends: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }], //array of user ids
  },
  { timestamps: true }
); //timestamps will create createdAt and updatedAt fields automatically

//Note: few values are set to default empty strings to avoid undefined values in the database--as they are updated in onboarding process

//pre hook to hash password before saving user---this info is obtained from sigup controller to create new user
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) {
    //if password is not modified, move to next middleware
    return next();
  }
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
  } catch (err) {
    console.error("Error hashing password:", err);
    next(err);
  }
});

//matchPassword function
userSchema.methods.matchPassword = async function (enteredPassword) {
  const isPasswordCorrect = await bcrypt.compare(
    enteredPassword,
    this.password
  );
  return isPasswordCorrect;
};

//creating User model
const User = mongoose.model("User", userSchema);

export default User;
