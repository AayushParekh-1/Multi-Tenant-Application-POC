import Tenant from '../models/tenant_model.js';
import Membership from "../models/membership_model.js";

export const createTenant = async(req,res) => {
    const tenant = await Tenant.create({
        tenantName: req.body.tenantName,
        createdBy: req.user.userId
    })

    await Membership.create({
        userId: req.user.userId,
        tenantId: tenant._id,
        role: 'admin'
    });

    res.json(tenant)
}