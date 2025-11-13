import jwt from 'jsonwebtoken';
/**
 * 
 * @param {import("express").Request} req 
 * @param {import("express").Response} res 
 * @param {import("express").NextFunction} next  
 */

export const authmiddleware = (req, res, next) => {    
    const authHeader = req.headers['authorization'];   
    if (!authHeader) {        
        return res.status(401).json({ status: "error", message: "Unauthorized" });    
    }
    const token = authHeader.split(' ')[1];
    if (!token) {
        return res.status(401).json({ status: "error", message: "Unauthorized" });
    }
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        // console.log("Decoded token:", decoded);
        req.user = decoded;
        next();
    } catch (error) {
        return res.status(401).json({ status: "error", message: "Unauthorized" });
    }
}

export const Authorization = (roles=[])=>{
    return (req,res,next)=>{
        const user = req.user;  
        // console.log("User in Authorization middleware:", user);
        if(!user){
            return res.status(401).json({status:"error",message:"unauthorized"});   
        }
        if(!roles.includes(user.role)){
            return res.status(403).json({status:"error",message:"You are not allowed to access this resource"});
        }
        next();
    }
}