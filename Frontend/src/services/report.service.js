export const reportService = {
  getPath(type, date) {
    const params = new URLSearchParams({ date });

    return `/reports/${type}?${params}`;
  },
};
