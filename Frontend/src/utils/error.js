export function getErrorMessage(
  error,
  fallback = "Something went wrong. Please try again.",
) {
  if (error?.code === "ECONNABORTED") {
    return "The request timed out. Please try again.";
  }

  if (error?.code === "ERR_NETWORK" || error?.message === "Network Error") {
    return "Unable to connect to the server. Please check your connection.";
  }

  const message = error?.response?.data?.message;

  if (typeof message === "string" && message) {
    return message;
  }

  return fallback;
}
