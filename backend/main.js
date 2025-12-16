import express from 'express';
import dotenv from 'dotenv';
import { connectDB } from './config/db.js'

import authRoutes from './routes/auth_routes.js';
import tenantRoutes from './routes/tenant_routes.js';
import expenseRoutes from './routes/expense_routes.js';

dotenv.config();
connectDB();

const app = express();
app.use(express.json());

app.use('/api/auth', authRoutes),
app.use("/api/tenants", tenantRoutes);
app.use("/api/expenses", expenseRoutes);


const PORT = process.env.PORT;
app.listen(PORT, (req,res) => {
    console.log(`Server Running at http://localhost:${PORT}`)
})