
import { Router } from "express";
import { registerUser, getCurrentUser } from "../controllers/user.controller.js";
import {upload} from "../middlewares/multer.middleware.js";
import { loginUser } from "../controllers/user.controller.js"; 
import {logOutUser} from "../controllers/user.controller.js";
import {getUserPlaylist} from "../controllers/video.cntroller.js";   
import {History} from "../controllers/video.cntroller.js";
import {WatchLater} from "../controllers/video.cntroller.js";
import {LikedVideos} from "../controllers/video.cntroller.js";  
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { getvideo } from "../controllers/video.cntroller.js";
import { addInHistory } from "../controllers/video.cntroller.js";
import { AddToPlaylist } from "../controllers/video.cntroller.js";
import{ addInWatchLater } from "../controllers/video.cntroller.js";
import { AddLikeVideo } from "../controllers/video.cntroller.js";  


const router = Router()

router.route("/register").post(
    upload.fields([
        {
            name: "avatar",
            maxCount: 1
        }, 
        {
            name: "coverImage",
            maxCount: 1
        }
    ]),
    registerUser )

router.route("/login").post(loginUser)
router.route("search/:text").post(verifyJWT)
router.route("/Setting").get(verifyJWT , getCurrentUser)

router.route("/playlist/:id").post(verifyJWT ,getUserPlaylist)
router.route("/playlist/Add/:id").post(verifyJWT,AddToPlaylist) 


router.route("/video/play/:videoId").post(verifyJWT,getvideo,addInHistory)
router.route("/History").post(verifyJWT ,History)

router.route("/WatchLater").post(verifyJWT ,WatchLater)
router.route("/WatchLater/Add/:id").post(verifyJWT ,addInWatchLater)

router.route("/likedVideos").post(verifyJWT ,LikedVideos) 
router.route("/likeVideos/Add/:id").post(verifyJWT ,AddLikeVideo)

// router.route("/AddToPlaylist").post(verifyJWT ,AddToPlaylist)
// router.route("/AddLikeVideo").post(verifyJWT ,AddLikeVideo)

//secured route
router.route("/logout").post(verifyJWT ,logOutUser)




export default router
