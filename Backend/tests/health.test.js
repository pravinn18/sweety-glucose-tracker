import { describe, it, expect } from "vitest";
import request from "supertest";

const api = request("http://127.0.0.1:5000");

describe("Sweety API health", () => {
  it("should confirm the API is running", async () => {
    const response = await api.get("/api/health");

    expect(response.status).toBe(200);
  });

  it("should confirm PostgreSQL is connected", async () => {
    const response = await api.get("/api/health/db");

    expect(response.status).toBe(200);
  });
});

describe("Protected endpoints", () => {
  it("should reject unauthenticated session requests", async () => {
    const response = await api.get("/api/auth/me");

    expect(response.status).toBe(401);
  });

  it("should reject unauthenticated reading requests", async () => {
    const response = await api.get("/api/readings");

    expect(response.status).toBe(401);
  });

  it("should reject unauthenticated report requests", async () => {
    const response = await api.get("/api/reports/daily?date=2024-03-15");

    expect(response.status).toBe(401);
  });
});
