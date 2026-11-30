const express = require("express")
const cors = require("cors")

const app = express()
app.use(cors())
app.use(express.json())

app.get("/api/get", (reg,res)=>{
    res.status(200).json({
        success: true,
        message: "ok success"
    })
})
const connectDB = require("./config/db")
const dotenv = require("dotenv")
dotenv.config()
connectDB()

const UserRoutes = require("./routes/userRoutes")
app.use("/api/users",UserRoutes)

app.listen(5001,()=>{
    console.log("server running at 5001")
    console.log("success")

})