import mongoose from "mongoose";
import dotenv from "dotenv";
import { createApp } from "./app.js";
dotenv.config();

for (const name of ["MONGODB", "JWT_SECRET"]) {
  if (!process.env[name]) {
    console.error(`Missing ${name} in .env (see .env.example).`);
    process.exit(1);
  }
}

mongoose
  .connect(process.env.MONGODB)
  .then(() => {
    console.log("Connected to MongoDB");
  })
  .catch((err) => {
    console.log(err);
  });

const port = Number(process.env.PORT) || 3000;

createApp().listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
