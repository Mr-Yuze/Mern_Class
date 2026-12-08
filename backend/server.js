const dns = require("dns");
dns.setServers(["10.175.90.80"]);
const express = require("express")
const cors = require("cors")

const app = express()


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

const allowedorigins=[
    "http://localhost:5173","https://mern-class-sigma.vercel.app"
]

const UserRoutes = require("./routes/userRoutes")
const AuthRoutes = require("./routes/authRoutes")
const errorhandling = require("./middleware/errorhandlingmiddleware")
const ratelimit = require("./middleware/ratelimitmiddleware")
const corsOption={
    origin:function(origin,callback){
        if(!origin){
            return callback(null,true)
        } 
        if(allowedorigins.includes(origin)){
            callback(null,true)

        }else{
            callback(new Error("not allowed by CORS"))
        }
    },
    methods : ["GET","POST","PUT","DELETE","PATCH","OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
    
}

app.use(cors(corsOption))
app.use(express.json())
app.use(ratelimit)
app.use("/api/users",ratelimit,UserRoutes)
app.use("/api/auth",ratelimit,AuthRoutes)
app.use(errorhandling)
app.listen(5001,()=>{
    console.log("server running at 5001")
    console.log("success")

})  