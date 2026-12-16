import { mockData } from "../data/mockData";
import { api } from "./api";

const load = async () => (await api.getMaster()) || mockData;

export const financeService = {
  async summary() {
    const data = await load();
    const payments = (data.payments || []).reduce((s, p) => s + Number(p.amount || 0), 0);
    const expenses = (data.expenses || []).reduce((s, p) => s + Number(p.amount || 0), 0);
    const salaries = (data.salaries || []).reduce((s, p) => s + Number(p.amount || 0), 0);
    const incomes = (data.incomes || []).reduce((s, p) => s + Number(p.amount || 0), 0);
    const debtors = (data.students || []).filter((s) => Number(s.balance) < 0);
    const debtSum = debtors.reduce((s, p) => s + Number(p.balance || 0), 0);

    return {
      payments,
      expenses,
      salaries,
      incomes,
      profit: incomes + payments - expenses - salaries,
      debtors: debtors.length,
      debtSum,
    };
  },

  async transactions() {
    const data = await load();
    return [
      ...(data.payments || []).map((p) => ({ ...p, type: "To'lov" })),
      ...(data.expenses || []).map((p) => ({ ...p, type: "Xarajat" })),
      ...(data.salaries || []).map((p) => ({ ...p, type: "Ish haqi" })),
      ...(data.incomes || []).map((p) => ({ ...p, type: "Kirim" })),
    ];
  },
};
