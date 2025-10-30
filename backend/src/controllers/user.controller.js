import { asyncHandler } from "../utils/asyncHandler.js";
import {ApiError} from "../utils/ApiError.js"
import { User} from "../models/user.model.js"
import {uploadOnCloudinary} from "../utils/cloudinary.js"
import { ApiResponse } from "../utils/ApiResponse.js";
import jwt from "jsonwebtoken";


//function for accesstoken and refresh token generation
const generateTokens = async (userid)=>{
    try {
        return jwt.sign(
            { userid },                   // 1. Payload (data inside the token)
            process.env.JWT_SECRET,       // 2. Secret key used to sign the token
             
            {expiresIn: process.env.JWT_EXPIRES_IN || "5d",   // 3. Token expiration time
        });
    }
    catch (error) {
        throw new ApiError(500, "token not generate successfully");
    }
} 


const registerUser = asyncHandler( async (req, res) => {
    // get user details from frontend
    // validation - not empty
    // check if user already exists: username, email
    // check for images, check for avatar
    // upload them to cloudinary, avatar
    // create user object - create entry in db
    // remove password and refresh token field from response
    // check for user creation
    // return res


    const {fullName, email, username, password } = req.body
   
    if (
        [fullName, email, username, password].some((field) => field?.trim() === "")
    ) {
        throw new ApiError(400, "All fields are required")
    }

    const existedUser = await User.findOne({
        $or: [{ username }, { email }]
    })

    if (existedUser) {
        throw new ApiError(409, "User with email or username already exists")
        console.log("user already exists")
    }
    //console.log(req.files);

    const avatarLocalPath = req.files?.avatar[0]?.path ;
    let coverImageLocalPath = req.files?.coverImage[0]?.path;

 
    if (req.files && Array.isArray(req.files.coverImage) && req.files.coverImage.length > 0) {
        coverImageLocalPath = req.files.coverImage[0].path
    }
    

    if (!avatarLocalPath) {
        throw new ApiError(400, "Avatar file is required")
    }

    const avatar = await uploadOnCloudinary(avatarLocalPath)
    const coverImage = await uploadOnCloudinary(coverImageLocalPath)

    if (!avatar) {
        throw new ApiError(400, "Avatar file is required")
    }
   

    const user = await User.create({
        fullName,
        avatar: avatar.url,
        coverImage: coverImage?.url || "",
        email, 
        password,
        username: username.toLowerCase()
    })

    const createdUser = await User.findById(user._id).select(
        "-password -Token"
    )

    if (!createdUser) {
        throw new ApiError(500, "Something went wrong while registering the user")
    }

    return res.status(201).json(
        new ApiResponse(200, createdUser, "User registered Successfully")
    )

} )


const loginUser = asyncHandler(async (req, res) => {
 
    // get data from frontend
    const { email, username, password } = req.body;
  
    // validate data
    if (!username && !email) {
      throw new ApiError(400, "Email or username is required");
    }
    if (!password) {
      throw new ApiError(400, "Password is required");
    }
  
    // check if user exists
    const user = await User.findOne({ $or: [{ username }, { email }] });
    if (!user) {
      throw new ApiError(404, "User not found");
    }
  
    // check password
    const isPasswordValid = await user.isPasswordCorrect(password);
    if (!isPasswordValid) {
      throw new ApiError(401, "Invalid password");
    }
  
    // create access token and refresh token
    const Token  = await generateTokens(user._id);
  
    // get user without sensitive fields
    const logedInUser = await User.findById(user._id).select(
      "-password "
    );
  
    // set cookie
    const option = {
      httpOnly: true,
      secure: true, // use false if testing on localhost http
    };
  
    // response
    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          { logedInUser,Token },
          "User logged in successfully"
        )
      );
  
});



const logOutUser = asyncHandler( async (req, res) => {  
    try {
        User.findByIdAndUpdate(
            req.user._id,   
            {$set:{Token: undefined}},
            {new: true}
        )
    
        const option = { 
            httpOnly: true,
             secure: true
        }
    
        return res
        .status(200)
        ,localStorage.removeItem("Token")
        .json(new ApiResponse(200, null, "User logged out successfully"))
    } catch (error) {
        throw new ApiError(500,"error during logout")
    }


    
})


const changeCurrentPassword = asyncHandler( async (req, res) => {
    const{ oldPassword, newPassword } = req.body
    if(!oldPassword || !newPassword) {
        throw new ApiError(400, "Old password and new password are required")
    }
    const user = await User.findById(req.user._id)

    isPasswordCorrect = await user.isPasswordCorrect(oldPassword)

    if(!isPasswordCorrect) {
        throw new ApiError(401, "Old password is incorrect")
    }   
     user.password = newPassword
    await user.save({validateBeforeSave: false})

    return res
    .status(200)
    .json(
        new ApiResponse(200, null, "Password changed successfully")
    )
})

const getCurrentUser = asyncHandler( async (req, res) => {
    console.log(req.user)
    return res
    .status(200)    
    .json(
        new ApiResponse(200, req.user, "Current user fetched successfully") 
    )
})

const updateAccountDetails = asyncHandler( async (req, res) => {

    const{ fullName, username, email } = req.body
    if(!fullName || !username || !email) {
        throw new ApiError(400, "Full name, username and email are required")
    }
    const user = await User.findByIdAndUpdate(
        req.user._id,
        {
           $set:{ fullName,
                  username,
                  email
                } 
        },
        {new: true}
    ).select("-password")

    if(!user){
        throw new ApiError(404, "User not found")   
    }

    return res
    .status(200)
    .json(
        new ApiResponse(200, user, "Account details updated successfully")
        )
})

const updatecoverImage = asyncHandler( async (req, res) => {
    const coverImageLocalPath = req.file?.path;
    if(!coverImageLocalPath) {
        throw new ApiError(400, "Cover image file is required")
    }   

    const coverImage = await uploadOnCloudinary(coverImageLocalPath);
    if(!coverImage.url) {
        throw new ApiError(400, "Cover image file is required")
    }

    await User.findByIdAndUpdate(
        req.user._id,
        {
            $set:{
                coverImage: coverImage.url
            }
        },{new: true}
    ).select ("-password    ")

    return res
    .status(200)
    .json(
        new ApiResponse(200, cover, "Cover image updated successfully")
    )
})

const UpdateAvatarImage = asyncHandler(async(req,res)=>{
    const avatarLocalPath = req.file.path
    if(!avatarLocalPath) {
        throw new ApiError(400, "Avatar file is required")
    }
    const avatar = await uploadOnCloudinary(avatarLocalPath)
    
    if(!avatar.url) {
        throw new ApiError(400, "Avatar file is required")
    }

    await User.findByIdAndUpdate(
        req.user._id,
        {
            $set:{
                avatar: avatar.url
            }
        },{new: true}
    ).select ("-password")

    return res
    .status(200)
    .json(
        new ApiResponse(200, avatar, "Avatar updated successfully")
    )
})



export {
    registerUser,
    loginUser,
    logOutUser,
    changeCurrentPassword,
    getCurrentUser,
    updateAccountDetails,
    updatecoverImage,
    UpdateAvatarImage,
}