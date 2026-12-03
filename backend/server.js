const express = require("express")
const cors = require("cors")

const app = express()
app.use(cors())
app.use(express.json())

app.get("/api/get", (reg,res)=>{
    res.json({
        success: true,
        message: "ok success"
    })
})
const connectDB = require("./config/db")
const dotenv = require("dotenv")
dotenv.config()
connectDB()

const UserRoutes = require("./routes/userRoutes")
const AuthRoutes = require("./routes/authRoutes")
const errorhandling = require("./middleware/errorhandlingmiddleware")
app.use("/api/users",UserRoutes)
app.use("/api/auth",AuthRoutes)
app.use(errorhandling)
app.listen(5001,()=>{
    console.log("server running at 5001")
    console.log("success")

})