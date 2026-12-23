import { env } from "../config/env.js";

import { redis } from "../config/redis.js";

import { createReportCache } from "../utils/reportCache.js";

export const reportCache = createReportCache(
  redis,
  env.REPORT_CACHE_TTL_SECONDS,
);
