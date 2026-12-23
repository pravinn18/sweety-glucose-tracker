import { useEffect, useState } from "react";

import api from "../api/axios";
import { useAuth } from "./useAuth";
import { getErrorMessage } from "../utils/error";

export function useApiData(path, version = 0) {
  const { refreshUser } = useAuth();

  const [state, setState] = useState(null);

  const key = `${path}:${version}`;

  useEffect(() => {
    if (!path) return;

    const controller = new AbortController();

    api
      .get(path, {
        signal: controller.signal,
      })
      .then(({ data }) => {
        if (controller.signal.aborted) return;

        setState({
          key,
          data,
          error: "",
        });
      })
      .catch((error) => {
        if (controller.signal.aborted) return;

        setState({
          key,
          data: null,
          error: getErrorMessage(error),
        });

        if (error.response?.status === 401) {
          void refreshUser();
        }
      });

    return () => controller.abort();
  }, [path, key, refreshUser]);

  const current = state?.key === key ? state : null;

  return {
    data: path ? (current?.data ?? null) : null,
    error: path ? (current?.error ?? "") : "",
    loading: Boolean(path && !current),
  };
}
