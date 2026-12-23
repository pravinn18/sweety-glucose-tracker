import api from "../api/axios";

export const readingService = {
  async getAll(params = {}) {
    const { data } = await api.get("/readings", {
      params,
    });

    return data;
  },

  async create(payload) {
    const { data } = await api.post("/readings", payload);

    return data;
  },

  async update(id, payload) {
    const { data } = await api.patch(`/readings/${id}`, payload);

    return data;
  },

  async remove(id) {
    const { data } = await api.delete(`/readings/${id}`);

    return data;
  },
};
