import dotenv from "dotenv";
dotenv.config();

import mongoose from "mongoose";
import connectDB from "../config/db.js";
import locationImportService from "../services/locationImport.service.js";

async function run() {
    try {
      await connectDB();

      console.log("Connected to MongoDB");

      await locationImportService.importLocations();
    }
    catch (error) {
      console.error(error);
    }
    finally {
      await mongoose.disconnect();

      console.log("Disconnected from MongoDB");
    }

}

run();