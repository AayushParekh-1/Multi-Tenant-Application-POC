/*JWT will contain two things that will come from the header:{
{
    userId,
    tenantId,
}*/

import jwt from 'jsonwebtoken';

export const protect = (req,res,next) => {
    const token = req.headers.authorisation?.split(" ")[1]; //?.split(" ")[1]; this is done to remove the bearer token thing.
    if(!token){
        return res.status(401).json({message: "No Token"});
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded; //{ uesrId, tenantId }
        next();
    } catch{
        res.status(401).json({message: "Invalid token"});
    }
};

// this will extract active tenant
// due to this every request is tenant-scoped automatically