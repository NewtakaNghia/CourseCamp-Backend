// IMPORT
import express from "express";
import path from "path";
import morgan from "morgan";
import "dotenv/config";

const app = express();

const PORT = process.env.PORT || 3000;

app.get("/", (req,res) => {
    res.send("Hello World!");
})

app.listen(PORT, () => console.log(`Server is running local at port ${PORT}`));