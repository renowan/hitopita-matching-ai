import { describe, expect, it } from "vitest";
import { ApiError, loginErrorMessage } from "../src/lib/api/client";

describe("loginErrorMessage", () => {
  it("401 だけをパスコード違いとして出す", () => {
    expect(loginErrorMessage(new ApiError(401, { error: "invalid_passcode" }))).toBe("パスコードが違います");
  });

  it("429 は試行回数の案内", () => {
    expect(loginErrorMessage(new ApiError(429, { error: "rate_limited" }))).toMatch(/試行が多すぎます/);
  });

  it("シークレット未設定はパスコード違いと区別する", () => {
    expect(loginErrorMessage(new ApiError(500, { error: "server_misconfigured" }))).toMatch(/設定に不備/);
  });

  it("API が起動していない（プロキシの 5xx・通信失敗）は接続できない旨を出す", () => {
    expect(loginErrorMessage(new ApiError(500, {}))).toMatch(/接続できません/);
    expect(loginErrorMessage(new TypeError("fetch failed"))).toMatch(/接続できません/);
  });
});
