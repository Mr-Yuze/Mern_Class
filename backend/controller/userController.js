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
        if(error.message==="validationerror"){
            res.status(400).json({
                success:false,
                message:error.message
            })
        }
        if(error.code===11000){
            res.status(409).json({
                success:false,
                message:"email alr exists"
            })
        }
        res.status(500).json({
            success: false,
            message: "Registraiton failed",
            data: error
        })
    }
}
const loginUser = async(req,res) =>{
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
                message:"no user id found"
            })
        }

        const token = jwt.sign({
            id:user_id,
            role:"user"
        },
        process.env.JWT_SECRET,{
            expiresIn:process.env.JWT_SECRET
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
        res.status(500).json({
            success:false,
            message: error
        })
    }
}

const getUser = async(req,res) =>{
    try{
        const user = await User.find().select("-password")
        res.status(200).json({
            success:true,
            message:"data fetched successfully",
            data:user

        })
    }catch(error){
        res.status(500).json({
            success:false,
            message: "failed to fetch"
        })
    }
}

module.exports = {registerUser, loginUser, getUser}