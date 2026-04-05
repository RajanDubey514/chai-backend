import { ApiError } from "../utils/ApiError.js";
import {asyncHandler} from "../utils/asyncHandler.js";
import { User } from "../models/user.modals.js";
import { uploadCloudinary } from "../utils/cloudinary.js";
import { ApiTResponse } from "../utils/ApiResponse.js";

const registerUser = asyncHandler( async (req , res) =>{
  // get user detail from the user
   const {username ,email ,fullname,password} = req.body
  
   // validation - not empty
     if(
        [username ,email ,fullname ,password].some( (field) => field?.trim() === "" )
     ){
       throw new ApiError( 400 , "All fields are required")
     }

    // check if user already exists : username , email
  const existingUser =  await User.findOne({
        $or: [ { username } , { email }]
    })

    if(existingUser){
        throw new ApiError( 409 , "user with email or user name already exists")
    }

  // check for image and aavtar
 const avatarLocalPath =  req.files?.avatar?.[0]?.path; 
 const coverImageLocalPath = req.files?.coverImage?.[0]?.path;

 if(!avatarLocalPath){
    throw new ApiError( 400 , "avatar file is required")
 }


  //upload them to cloudinary , avatar
 const avatar = await uploadCloudinary(avatarLocalPath);
  console.log(avatar , "cloud")
 const coverImage = await uploadCloudinary(coverImageLocalPath);
  console.log(coverImage , "cloud")

 if(!avatar){
     throw new ApiError(400 , "cloud avtar file is required")
    }


  //create user object - create  entry in db
 const user = await User.create({
    fullname ,
    avatar : avatar.url,
    coverImage: coverImage?.url || "",
    email , 
    password,
    username : username.toLowerCase()
 })

  // remove password and refresh token field from response &&
  //check for user creation
  const createdUser = await User.findById(user._id).select(
    "-password -refreshToken"
  )
  if(!createdUser){
    throw new ApiError( 500 , "Somthing went wrong while registering the user")
  }

  // return response
  return res.status(201).json(
    new ApiTResponse( 200  , createdUser , "user registerde successfully")
  )
})

export {registerUser}