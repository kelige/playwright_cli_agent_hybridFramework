import "dotenv/config";
import { randomUUID } from "node:crypto";
import { expect, request, test } from "@playwright/test";
import { PlatformRoutes, PlatformRouteBuilders } from "../../../api/endpoints/platformRoutes";
import { PlatformSession, platformBaseUrl, provisionUniversity } from "../../../utils/platformClient";
import { loginBody, rel } from "../../../utils/apiClient";
import { runCase } from "../../../utils/caseRunner";

/**
 * Pending Platform Admin API cases from docs/testcases/01-platform-admin.csv.
 * Each case is exercised against the live control plane and recorded through
 * runCase so one failure cannot hide later checks.
 */

const platformUrl = platformBaseUrl();
const email = process.env.PLATFORM_ADMIN_EMAIL ?? "";
const password = process.env.PLATFORM_ADMIN_PASSWORD ?? "";
const tenantUrl = (process.env.WEB_APP_URL ?? "").replace(/\/+$/, "");
const runId = Date.now().toString(36).toLowerCase();

test.describe("Pending Platform Admin API cases @regression", () => {
  test.skip(!platformUrl, "Set PLATFORM_URL to the platform console.");
  test.skip(!email || !password, "Set PLATFORM_ADMIN_EMAIL and PLATFORM_ADMIN_PASSWORD.");

  async function platform(): Promise<PlatformSession> {
    const session = await PlatformSession.login(email, password);
    expect(session.loginResponse.status(), "platform login").toBe(200);
    return session;
  }

  async function tenantRows(session: PlatformSession): Promise<Array<Record<string, unknown>>> {
    const response = await session.get(PlatformRoutes.ENTERPRISE_TENANTS);
    expect(response.status(), "tenant list").toBe(200);
    return (await response.json()) as Array<Record<string, unknown>>;
  }

  async function currentTenant(session: PlatformSession): Promise<Record<string, unknown>> {
    const rows = await tenantRows(session);
    const wanted = process.env.DVS_TENANT_NAME ?? "";
    return (
      rows.find((row) => String(row.name ?? "") === wanted) ??
      rows.find((row) => String(row.hostname ?? "").includes("automation-testing")) ??
      rows[0] ??
      {}
    );
  }

  function provisionPayload(suffix: string) {
    const code = `pending-${suffix}-${runId}`;
    return {
      name: `Pending ${suffix} ${runId}`,
      code,
      admin_email: `${code}@example.com`,
      admin_first_name: "Pending",
      admin_last_name: "Admin",
      plan: "enterprise",
    };
  }

  test("PAC-006 device-tagged login body and PAC-036 provisioning status @platform-admin @testcase @api", async () => {
    const session = await platform();
    try {
      await runCase(
        "PAC-006",
        {
          title: "Device-tagged login body does not yield a browser-parity session",
          expected: "200; session cookies are issued and the tenants read returns 200",
        },
        async () => {
          const cookies = (await session.api.storageState()).cookies;
          expect(cookies.length).toBeGreaterThan(0);
          expect(cookies.some((cookie) => cookie.name === "sessionid" || cookie.name === "csrftoken")).toBe(true);
          const tenants = await session.get(PlatformRoutes.ENTERPRISE_TENANTS);
          expect(tenants.status()).toBe(200);
        },
      );

      await runCase(
        "PAC-036",
        {
          title: "Provisioning success status is not stable",
          expected: "The console path returns 200 on success",
        },
        async () => {
          const payload = provisionPayload("pac036");
          const response = await session.post(PlatformRoutes.ENTERPRISE_TENANTS, payload);
          expect(response.status()).toBe(200);
          const body = (await response.json()) as Record<string, unknown>;
          expect(body.id ?? body.tenant_id ?? body.code).toBeTruthy();
        },
      );
    } finally {
      await session.dispose();
    }
  });

  test("PAC-011 signing out ends the platform session @platform-admin @testcase @api", async () => {
    {
      const session = await platform();
      try {
        await runCase(
          "PAC-011",
          {
            title: "Signing out does not end the platform session",
            expected: "The next tenants request is 401 or 403",
          },
          async () => {
            const logout = await session.post("/api/v1/auth/logout", {});
            expect([200, 204, 401, 403]).toContain(logout.status());
            const after = await session.get(PlatformRoutes.ENTERPRISE_TENANTS);
            expect([401, 403]).toContain(after.status());
          },
        );
      } finally {
        await session.dispose();
      }
    }
  });

  test("PAC-077, PAC-089, PAC-094, PAC-098 tenant mutations and switch @platform-admin @testcase @api", async () => {
    const session = await platform();
    try {
      const created = await provisionUniversity(session, {
        name: `Pending Mutation ${runId}`,
        code: `pending-mut-${runId}`,
        adminEmail: `pending-mut-${runId}@example.com`,
        adminFirstName: "Pending",
        adminLastName: "Admin",
      });
      const tenantId = created.tenantId;

      await runCase(
        "PAC-077",
        {
          title: "Update with an empty body changes tenant data",
          expected: "4xx, or a 200 that is a strict no-op; name, code, hostname and administrator email are unchanged",
        },
        async () => {
          const before = (await tenantRows(session)).find((row) => String(row.id ?? "") === tenantId) ?? {};
          const response = await session.patch(PlatformRouteBuilders.tenant(tenantId), {});
          if (response.status() >= 200 && response.status() < 300) {
            const after = (await tenantRows(session)).find((row) => String(row.id ?? "") === tenantId) ?? {};
            expect(after.name).toBe(before.name);
            expect(after.code).toBe(before.code);
          } else {
            expect(response.status()).toBeGreaterThanOrEqual(400);
            expect(response.status()).toBeLessThan(500);
          }
        },
      );

      await runCase(
        "PAC-089",
        {
          title: "Tenant details cannot be updated",
          expected: "2xx and the list shows the new value exactly once",
        },
        async () => {
          const nextName = `Pending Renamed ${runId}`;
          const response = await session.patch(PlatformRouteBuilders.tenant(tenantId), { name: nextName });
          expect(response.status()).toBeGreaterThanOrEqual(200);
          expect(response.status()).toBeLessThan(300);
          const rows = await tenantRows(session);
          expect(rows.filter((row) => String(row.name ?? "") === nextName)).toHaveLength(1);
        },
      );

      await runCase(
        "PAC-094",
        {
          title: "Administrator password reset does not issue a new handover",
          expected: "A new one-time password is delivered once and the tenant accepts it with must_change_password true",
        },
        async () => {
          const response = await session.post(PlatformRouteBuilders.tenantAdminReset(tenantId), {});
          expect(response.status()).toBeGreaterThanOrEqual(200);
          expect(response.status()).toBeLessThan(300);
          const body = (await response.json()) as Record<string, unknown>;
          const serialized = JSON.stringify(body).toLowerCase();
          expect(serialized).toMatch(/temporary_password|temp_password|initial_password|password/);
          expect(serialized).toMatch(/must_change_password|temporary_password/);
        },
      );

      await runCase(
        "PAC-098",
        {
          title: "Tenant switch does not change the active control-plane context",
          expected: "The response identifies the new active tenant and subsequent reads reflect it, while the estate data is unchanged",
        },
        async () => {
          const before = await tenantRows(session);
          const response = await session.post(PlatformRoutes.ENTERPRISE_TENANT_SWITCH, { tenant_id: tenantId });
          expect(response.status()).toBeGreaterThanOrEqual(200);
          expect(response.status()).toBeLessThan(300);
          const body = await response.json();
          expect(JSON.stringify(body)).toContain(tenantId);
          const after = await tenantRows(session);
          expect(after.length).toBe(before.length);
        },
      );
    } finally {
      await session.dispose();
    }
  });

  test("PAC-101 no decommission path exists @platform-admin @testcase @api", async () => {
    const session = await platform();
    try {
      await runCase(
        "PAC-101",
        {
          title: "A tenant delete or decommission path exists",
          expected: "DELETE is refused (404/405) and nothing is removed",
        },
        async () => {
          const tenant = await currentTenant(session);
          const id = String(tenant.id ?? tenant.tenant_id ?? "");
          if (!id) throw new Error("No tenant id is available for DELETE probe.");
          const cookies = (await session.api.storageState()).cookies;
          const csrf = cookies.find((cookie) => cookie.name === "csrftoken")?.value;
          const response = await session.api.delete(rel(PlatformRouteBuilders.tenant(id)), {
            headers: csrf ? { "X-CSRFToken": csrf } : {},
          });
          expect([404, 405]).toContain(response.status());
        },
      );
    } finally {
      await session.dispose();
    }
  });

  test("PAC-113 an institution can be created @platform-admin @testcase @api", async () => {
    const session = await platform();
    try {
      await runCase(
        "PAC-113",
        {
          title: "An institution cannot be created",
          expected: "2xx and the institution appears exactly once in the list",
        },
        async () => {
          const code = `pending-inst-${runId}`;
          const response = await session.post(PlatformRoutes.ENTERPRISE_INSTITUTIONS, {
            name: `Pending Institution ${runId}`,
            code,
            kind: "university",
          });
          expect(response.status()).toBeGreaterThanOrEqual(200);
          expect(response.status()).toBeLessThan(300);
          const list = await session.get(PlatformRoutes.ENTERPRISE_INSTITUTIONS);
          expect(list.status()).toBe(200);
          const body = (await list.json()) as unknown[];
          const rows = Array.isArray(body) ? body : ((body as Record<string, unknown>).results as unknown[]) ?? [];
          const matching = rows.filter((row) => JSON.stringify(row).includes(code));
          expect(matching).toHaveLength(1);
        },
      );
    } finally {
      await session.dispose();
    }
  });

  test("PAC-079 handover administrator id identifies the created user @platform-admin @testcase @api", async () => {
    const session = await platform();
    try {
      await runCase(
        "PAC-079",
        {
          title: "Handover administrator id does not identify the created user",
          expected: "The same numeric user id and an administrator role",
        },
        async () => {
          const handover = await provisionUniversity(session, {
            name: `Pending Handover ${runId}`,
            code: `pending-ho-${runId}`,
            adminEmail: `pending-ho-${runId}@example.com`,
            adminFirstName: "Pending",
            adminLastName: "Handover",
          });
          expect(handover.adminUserId).toBeGreaterThan(0);
          const api = await request.newContext({
            baseURL: `${handover.tenantUrl}/`,
            ignoreHTTPSErrors: true,
            extraHTTPHeaders: {
              Accept: "application/json",
              Origin: handover.tenantUrl,
              Referer: `${handover.tenantUrl}/`,
            },
          });
          try {
            const login = await api.post("api/v1/auth/login", {
              data: loginBody(handover.adminEmail, handover.temporaryPassword),
            });
            expect([200]).toContain(login.status());
            const me = await api.get("api/v1/auth/me");
            expect(me.status()).toBe(200);
            const body = (await me.json()) as Record<string, unknown>;
            const user = (body.user as Record<string, unknown> | undefined) ?? body;
            expect(Number(user.id ?? user.user_id)).toBe(handover.adminUserId);
            expect(String(body.role ?? user.role ?? "")).toMatch(/admin/i);
          } finally {
            await api.dispose();
          }
        },
      );
    } finally {
      await session.dispose();
    }
  });
});
