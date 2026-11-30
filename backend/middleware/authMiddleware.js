const jwt = require('jsonwebtoken');

module.exports =(req,res,next)=>{

const authHeader = req.header('Authorization');

if(!authHeader || !authHeader.startsWith('Bearer ')){
    return res.status(401).json({
        success:false,
        errorCode:'NO_TOKEN',
        message:'Access denied. No token provided.'
    });
}
const token = authHeader.split(' ')[1];

try{
    // التحقق من صحة التوكين وفك التشفير
    const decoded =jwt.verify(token, process.env.JWT_SECRET);

    req.user = decoded;

    // السماح للطلب بالمرور للخطوة التالية
    next();
}catch(error){
    res.status(401).json({
        success:false,
        errorCode:'INVALID_TOKEN',
        message:'Invalid or expired token.'
    });
}

};