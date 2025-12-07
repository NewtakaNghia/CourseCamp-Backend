// IMPORT
import express from "express";
import path from "path";
import morgan from "morgan";
import dotenv from "dotenv";
import cors from "cors";
import rootRouter from "./src/routes/index.js";
import { errorHandler } from "./src/helper/handleError.js";
dotenv.config();
const app = express();
//Middleware setup
app.use(cors());

app.use(express.json());

// app.use(morgan('dev'));

const PORT = process.env.PORT || 3000;
// Root routes for calling app.
app.use("/api", rootRouter);

app.use("/", (req, res) => {
    res.status(404).send("Not an API url, please write approriate URL!");
})

app.use(errorHandler);

app.listen(PORT, () => console.log(`Server is running local at port ${PORT}`));