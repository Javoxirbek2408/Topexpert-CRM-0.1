import { mockData } from "../data/mockData";
import { api } from "./api";

const load = async () => (await api.getMaster()) || mockData;

export const leadService = {
  async list() {
    const data = await load();
    return data.leads || [];
  },

  async get(id) {
    const leads = await this.list();
    return leads.find((l) => l.id === Number(id)) || null;
  },

  async byStage(stageId) {
    const leads = await this.list();
    return leads.filter((l) => l.stageId === Number(stageId));
  },
};
