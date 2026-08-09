/**
 * Point d'entrée du domaine transactions.
 * Réexporte les helpers partagés, le listing global, et les CRUD income/expenses.
 */
export type {
  CreateTransactionInput,
  ListTransactionsOptions,
  TransactionKind,
  UpdateTransactionInput,
} from "./shared";

export { toFinanceTransaction } from "./shared";

export { listAllTransactions } from "./list-all";

export {
  createIncome,
  listIncome,
  countIncome,
  getIncomeById,
  updateIncome,
  deleteIncome,
} from "./income";

export {
  createExpense,
  listExpenses,
  countExpenses,
  getExpenseById,
  updateExpense,
  deleteExpense,
} from "./expenses";
