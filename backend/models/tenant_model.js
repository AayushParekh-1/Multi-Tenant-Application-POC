import mongoose from 'mongoose';

const tenantSchema = new mongoose.Schema({
    tenantName: {
        type: String,
    },
    createdBy:{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    },
},{timeStamps: true})
//  setting timestamps: true in the schema options automatically manages two fields within your documents: createdAt and updatedAt\
export default mongoose.model("Tenant", tenantSchema)


// this model will represent a particular group/workplace
// no user is directly stored here.