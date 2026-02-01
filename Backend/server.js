import express from "express";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import mongoose from "mongoose";
import connectDB from "./db/connectDB.js";
import userRoutes from "./routes/user.route.js";
import todoRoutes from "./routes/todo.route.js";

dotenv.config();
const app = express()
app.use(express.json())
app.use(cookieParser());

app.use("/api/users",userRoutes);
app.use("/api/todos", todoRoutes);


connectDB()
.then(()=>{ //DB sanga connect vai sake paxi matra server run hunxa..(.catch uta connectDB ma vai sakeko xa so yaha garnu pardaina)
    app.listen(5000, ()=>{
console.log("Server is up and running");
});
});