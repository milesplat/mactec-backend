import dotenv from "dotenv";

dotenv.config();

import connectDB
from "./src/config/db.js";

const startServer = async () => {

  const appModule =
    await import("./src/app.js");

  const app =
    appModule.default;

  connectDB();

  const PORT =
    process.env.PORT || 5000;

  app.listen(PORT, () => {

    console.log(
      `Mactec server running on port ${PORT}`
    );

  });
};

startServer();