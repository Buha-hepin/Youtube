import dotenv from "dotenv";
import { app } from "./app.js";
import connectDB from "./db/index.js"; // assuming you export connectDB in db/index.js

// Load environment variables
dotenv.config({
  path: "./.env",
});

// Connect DB and start server
connectDB()
  .then(() => {
    app.listen(process.env.PORT || 8001,"0.0.0.0", () => {
      console.log(`⚙️ Server is running at port : ${process.env.PORT || 8000}`);
    });
  })
  .catch((err) => {
    console.error("❌ MONGO db connection failed !!!", err);
  });
