const User = require("../model/user")
const bcrypt =require("bcrypt")
const jwt = require("jsonwebtoken")
const dotenv = require("dotenv")
dotenv.config()
const registerUser = async(req, res) =>{
    try{
        const { name, email, password , age} = req.body

        //if( !username || !email || !password){
            //return res.status(400).json({
                //success:false,
                //message:"feilds are missing",
                
            //})
        //}
        const existinguser = await User.findOne({email})
        console.log(existinguser)
        if(existinguser){
            return res.status(409).json({
                success:false,
                message:"user already exists",
                data: email
                
            })
        }
        const hp = await bcrypt.hash(password,10)


        const data = new User({
            name,
            email,
            password:hp,
            age
        })

        await data.save()
        res.status(200).json({
            success: true,
            message: "Data stored successfully",
            data: data
        })

    }catch(error){
        console.error("REGISTER ERROR:", error);
        if(error.name==="ValidationError"){
            return res.status(400).json({
                success:false,
                message:error.message
            })
        }
        if(error.code===11000){
            return res.status(409).json({
                success:false,
                message:"email alr exists"
            })
        }
        res.status(500).json({
            success: false,
            message: "Registraiton failed",
            data: error.message
        })
    }
}
const loginUser = async(req,res,next) =>{
    try{
        const{email,password} = req.body;
        const user = await User.findOne({email})
        if(!user){
            return res.status(400).json({
                success: false,
                message: "no user id found"
            })
        }
        const vp = await bcrypt.compare(
            password,user.password
        )
        if(!vp){
            return res.status(400).json({
                sucess: false,
                message:"password invalid"
            })
        }

        const token = jwt.sign({
            id:user._id,
            role:user.role
        },
        process.env.JWT_SECRET,{
            expiresIn:"1d"
        }
    )

        res.status(200).json({
                success: true,
        message: "login success",
        token: token,
        user: {
            username: user.name,
            email: user.email
        }
        })
    } catch(error){
        next(error)
    }
}

module.exports = {registerUser, loginUser}