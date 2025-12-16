import express from 'express';
import {createTenant} from '../controllers/tenant_controller.js';
import { protect } from '../middleware/auth_middleware.js'

const router = express.Router();

router.post("/create", protect, createTenant)

export default router;