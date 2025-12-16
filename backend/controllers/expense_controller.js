import Expense from '../models/expense_model.js'

export const addExpense = async (req,res) => {
    const expense = await Expense.create({
        ...req.body,
        tenantId: req.user.tenantId,
        createdBy: req.user.userId

        //destructure the object coming from req.body and then extract the tenantId and the userId from that
    });
    res.json(expense)
};

export const getExpenses = async (req,res) => {
    const expenses = await Expense.find({
        tenantId: req.user.tenantId
    });

    res.json(expenses)
}