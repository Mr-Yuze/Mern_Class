const errorhandling = async(err,req,res,next)=>{
    const statuscode = err.statusCode || 500;
    res.status(statusCode).json({
        success:false,
        message:err.message || "Internal server error"
    })
}

module.exports = errorhandling;


