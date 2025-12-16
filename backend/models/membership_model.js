import mongoose from 'mongoose';

const membershipSchema = new mongoose.Schema({
    userId:{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    tenantId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Tenant"
    },
    role:{
        type: String,
        default: "member"
    }
});

export default mongoose.model("Membership", membershipSchema);


//the membership schema enables many to mant realtion that is from example single_user ↔ multiple tenants