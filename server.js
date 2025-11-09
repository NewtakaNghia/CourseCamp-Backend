// IMPORT
import express from "express";
import path from "path";
import morgan from "morgan";
import "dotenv/config";
import cors from "cors";
import rootRouter from "./src/routes/index.js";
cdotenv.config();
const app = express();

app.use(cors());

app.use(express.json());

const PORT = process.env.PORT || 3000;
// Root routes for calling app.
app.use("/api", rootRouter);

app.listen(PORT, () => console.log(`Server is running local at port ${PORT}`));