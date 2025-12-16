import User from '../models/user_model.js';
import Membership from '../models/membership_model.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';


export const register = async(req,res)=>{
    const {email, password, userName} = req.body;
    const hashed = await bcrypt.hash(password, 10);

    const user = await User.create({
        userName, email, password: hashed
    })
    res.status(201).json({
    id: user._id,
    email: user.email,
    userName: user.userName
});
 };

 export const login = async (req,res) => {
    const {email, password, tenantId} = req.body;

    const user = await User.findOne({email});
    if(!user){
        return res.status(404).json({message: "User not found"})
    }

    const match = await bcrypt.compare(password, user.password);
    if(!match) {
        return res.status(401).json({message: "Wrong Password"})
    }
    if(tenantId){
    const membership = await Membership.findOne({
        userId: user._id,
        tenantId
    });

    if(!membership){
        return res.status(403).json({message: "not part of tenant"});
    }

    }


    const token = jwt.sign(
        {
            userId: user._id, tenantId
        },
        process.env.JWT_SECRET,
        {
            expiresIn: "1d"
        }
    );

    res.json({token})
 };

//  Why tenantId in login
// User chooses which workspace
// Exactly how Slack works