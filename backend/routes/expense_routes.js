import express from 'express';
import {addExpense, getExpenses} from '../controllers/expense_controller.js'

import {protect} from '../middleware/auth_middleware.js';

const router = express.Router()

router.post("/addexpense", protect, addExpense);

// Get expenses of active tenant
router.get("/getexpense", protect, getExpenses);

export default router;

// this will prove the multi-tenancy
// as both the route rely on: 
// req.user.tenantId
// Same endpoint
// Same DB
// Different tenant context
// ➡ Different data
