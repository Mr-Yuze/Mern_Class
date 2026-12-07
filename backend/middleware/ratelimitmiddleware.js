const ratelimit = require("express-rate-limit");

const limiter = ratelimit({
    windowMs : 60*1000,
    limit : 5,
    message:{
        success:false,
        message:"To many request try after sometimes"
    },
    standardHeaders : "draft-8",
    legacyHeaders : false
})

module.exports = limiter;