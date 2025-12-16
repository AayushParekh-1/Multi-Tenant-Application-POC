import mongoose from 'mongoose';
const expenseSchema = new mongoose.Schema({
    title: String,
    amount: Number,
    category: String,
    tenantID: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Tenant',
    },
    createdBy:{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }
}, {timeStamp: true});

export default mongoose.model("Expense", expenseSchema);


// Every expense belongs to exactly one tenant
// Tenant isolation happens here