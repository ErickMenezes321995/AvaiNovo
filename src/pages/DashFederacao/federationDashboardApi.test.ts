import { api } from "../../API";
import { loadApiList } from "./federationDashboardApi";

jest.mock("../../API", () => ({
  api: { get: jest.fn() },
  isAxiosError: (error: unknown) =>
    Boolean(error && typeof error === "object" && (error as { isAxiosError?: boolean }).isAxiosError),
}));

const mockedGet = api.get as jest.Mock;

describe("loadApiList", () => {
  beforeEach(() => mockedGet.mockReset());

  it("uses the Axios response body and sends the authenticated JWT", async () => {
    const records = [{ id: 1 }];
    mockedGet.mockResolvedValue({ data: records });

    await expect(loadApiList<{ id: number }>("/api/tournaments", "session-jwt")).resolves.toEqual({
      data: records,
      error: null,
    });
    expect(mockedGet).toHaveBeenCalledWith("/api/tournaments", {
      headers: { Authorization: "Bearer session-jwt" },
    });
  });

  it("reports format errors instead of treating objects or malformed rows as empty lists", async () => {
    mockedGet.mockResolvedValue({ data: { content: [{ id: 1 }] } });

    const result = await loadApiList("/api/team", "session-jwt");
    expect(result.data).toBeNull();
    expect(result.error?.kind).toBe("format");

    mockedGet.mockResolvedValue({ data: [{ id: 1 }, null] });
    const malformedRowsResult = await loadApiList("/api/team", "session-jwt");
    expect(malformedRowsResult.data).toBeNull();
    expect(malformedRowsResult.error?.kind).toBe("format");
  });

  it("preserves HTTP status and safe server message", async () => {
    mockedGet.mockRejectedValue({
      isAxiosError: true,
      response: { status: 403, data: { message: "Acesso negado" } },
    });

    const result = await loadApiList("/api/team_memberships", "session-jwt");
    expect(result.data).toBeNull();
    expect(result.error).toEqual({ kind: "http", status: 403, message: "A API respondeu HTTP 403: Acesso negado" });
  });

  it("distinguishes a connection failure from an HTTP response", async () => {
    mockedGet.mockRejectedValue({ isAxiosError: true, request: {} });

    const result = await loadApiList("/api/matches/active", "session-jwt");
    expect(result.data).toBeNull();
    expect(result.error?.kind).toBe("network");
    expect(result.error?.status).toBeUndefined();
  });
});
