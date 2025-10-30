import mongoose from "mongoose";
import { DB_NAME}  from "../constant.js";

//connect db function
//mongoose.connect(`${MONGODB_URI}/${DB_NAME}`)
const connectDB = async () => {
    try {
        const connectionInstance = await mongoose.connect(`${process.env.MONGODB_URI}/${DB_NAME}`)
        console.log(`\n MongoDB connected !! DB HOST: ${connectionInstance.connection.host}`);
    } catch (error) {
        console.log("MONGODB connection FAILED ", error);
        /*process.exit(code) is the method used to stop a Node.js process manually.
        The exit code indicates how the process ended:
        0 → Success (no errors)
        1 → Failure or abnormal termination (commonly used for general errors)*/
        process.exit(1)
    }
}

export default connectDB