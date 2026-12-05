
import mongoose from "mongoose";
import dns from "node:dns";

const connectDB = async () => {
  try {
    // Use Google DNS for DNS SRV resolution
    dns.setServers(["8.8.8.8", "8.8.4.4"]);

    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB Connected Successfully!");
  } catch (error) {
    console.error("MongoDB Connection Failed:", error.message);
    process.exit(1);
  }
};

export default connectDB;
