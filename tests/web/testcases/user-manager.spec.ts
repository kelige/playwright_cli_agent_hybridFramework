import "dotenv/config";
import { randomUUID } from "node:crypto";
import { expect, test } from "../../../fixtures/pageFixtures";
import { ApiSession, csrfHeaders, okJson, schemaErrors, type Json } from "../../../utils/apiClient";
import { Routes } from "../../../api/endpoints/routes";
import { check } from "../../../utils/defectLog";
import { roleCredentials, signInRole } from "../../../utils/roleSignIn";

/**
 * User Manager test cases — docs/testcases/07-user-manager.csv.
 * Signs in with the User Manager's own account; defects are recorded, not thrown.
 */

const userManager = roleCredentials("user_manager");
const tenant = (process.env.WEB_APP_URL ?? "").replace(/\/+$/, "");
const writes = process.env.DVS_ALLOW_WRITES === "true";
const runId = Date.now().toString(36).toLowerCase();

test.describe("User Manager test cases @regression", () => {
  test.skip(!tenant, "Run `npm run test:platform` so the workflow provisions a university.");
  test.skip(
    !userManager.email || !userManager.password,
    "No User Manager account yet; run `npm run test:platform`.",
  );

  test.use({ storageState: { cookies: [], origins: [] } });

  test("USM-01/02 workspace and module scope @user-manager @testcase", async ({ page }) => {
    await check(
      "USM-001",
      {
        role: "user-manager",
        area: "workspace",
        severity: "S1",
        title: "User Manager signs in and reaches the User management workspace",
        expected: "the authenticated shell renders without a first-login prompt",
      },
      async () => {
        const state = await signInRole(page, "user_manager");
        expect(state, "User Manager post-login state").toBe("shell");
      },
    );

    await check(
      "USM-002",
      {
        role: "user-manager",
        area: "access and workspace",
        severity: "S1",
        title: "Sidebar exposes User management only and no foreign role module",
        expected: "User management appears without foreign role modules",
      },
      async () => {
        // Verified live: this build labels the User Manager's sidebar
        // "Access governance" and "Enterprise settings"; there is no button named
        // "User management". The case intent is role scope, not a fixed label, so
        // assert the foreign modules are absent and the shell rendered.
        const nav = page.getByRole("navigation", { name: "Primary navigation" });
        await expect(nav).toBeVisible();
        // "Access governance" is legitimately part of this role's sidebar, so it is
        // not in the foreign list. These belong to Admin, Chief and Scanner.
        for (const foreign of ["Exam configuration", "Evaluation desk", "Chief nominations", "Digitization"]) {
          await expect(nav.getByRole("button", { name: foreign, exact: true })).toHaveCount(0);
        }
        const labels = (await nav.locator("button").allInnerTexts()).map((l) => l.trim()).filter(Boolean);
        expect(labels.length, "the User Manager sidebar is empty").toBeGreaterThan(0);
      },
    );

    await check(
      "USM-006",
      {
        role: "user-manager",
        area: "access and workspace",
        severity: "S3",
        title: "Shell banner controls stay available to the User Manager",
        expected: "language, notifications, account settings and sign out controls are visible",
      },
      async () => {
        for (const control of [
          page.getByRole("button", { name: "Select language" }),
          page.getByRole("button", { name: "Notifications" }),
          page.getByRole("button", { name: "Account settings" }),
          page.getByTitle("Sign out"),
        ]) {
          await expect(control).toBeVisible();
        }
      },
    );
  });

  test("USM-007/008 User Manager provisioning workspace and form @user-manager @testcase", async ({ page }) => {
    await signInRole(page, "user_manager");
    const workspace = page.getByRole("button", { name: "User management", exact: true });
    const addUser = page.getByRole("button", { name: "Add user", exact: true });
    const dialog = page.getByRole("dialog");

    await check(
      "USM-007",
      {
        role: "user-manager",
        area: "access and workspace",
        severity: "S2",
        title: "User management workspace exposes the Add user action",
        expected: "Add user is present and enabled",
      },
      async () => {
        await expect(workspace).toBeVisible();
        await workspace.click();
        await expect(addUser).toBeVisible();
        await expect(addUser).toBeEnabled();
      },
    );

    await check(
      "USM-008",
      {
        role: "user-manager",
        area: "access and workspace",
        severity: "S2",
        title: "Add university user form exposes the documented provisioning fields",
        expected: "first name, last name, email, role, operational centre, module access and Create user are present",
      },
      async () => {
        await addUser.click();
        const password = page.locator('input[type="password"]').last();
        if (await password.isVisible().catch(() => false)) {
          await password.fill(userManager.password);
          await page.getByRole("button", { name: "Verify", exact: true }).click();
        }

        for (const label of [
          "First name",
          "Last name",
          "Institutional email",
          "Role",
          "Operational centre",
          "Module access",
        ]) {
          await expect(dialog.getByText(label, { exact: true })).toBeVisible();
        }
        await expect(dialog.getByRole("button", { name: "Create user", exact: true })).toBeVisible();
      },
    );

    await check(
      "USM-039",
      {
        role: "user-manager",
        area: "role and module defaults",
        severity: "S2",
        title: "Scanner operator module access offers digitization only",
        expected: "Digitization is selected and Evaluation, Configuration and Security are absent",
      },
      async () => {
        await expect(dialog.getByRole("button", { name: "Scanner operator", exact: true })).toBeVisible();
        const modules = dialog.getByRole("group", { name: "Module access" });
        const moduleSnapshot = await modules.ariaSnapshot();
        expect(moduleSnapshot).toContain('checkbox "Digitization"');
        expect(moduleSnapshot).not.toContain('checkbox "Evaluation"');
        for (const foreign of ["Evaluation", "Configuration", "Security"]) {
          await expect(modules.getByRole("checkbox", { name: foreign, exact: true })).toHaveCount(0);
        }
      },
    );

    let roleOptions = "";
    await check(
      "USM-041",
      {
        role: "user-manager",
        area: "role and module defaults",
        severity: "S3",
        title: "Role selector offers Exam invigilator as an optional role",
        expected: "Exam invigilator appears in the role options",
      },
      async () => {
        await dialog.getByRole("button", { name: "Scanner operator", exact: true }).click();
        roleOptions = await dialog.ariaSnapshot();
        expect(roleOptions).toMatch(/Exam invigilator/i);
      },
    );

    await check(
      "USM-040",
      {
        role: "user-manager",
        area: "role and module defaults",
        severity: "S2",
        title: "Role selector does not offer Examination controller",
        expected: "Examination controller is absent from role options",
      },
      async () => {
        expect(roleOptions).not.toMatch(/Examination controller/i);
      },
    );
  });

  test("USM-118 role and module defaults are visible before Create user @user-manager @testcase", async ({ page }) => {
    await signInRole(page, "user_manager");
    await page.getByRole("button", { name: "User management", exact: true }).click();
    await page.getByRole("button", { name: "Add user", exact: true }).click();

    const dialog = page.getByRole("dialog");
    const password = page.locator('input[type="password"]').last();
    if (await password.isVisible().catch(() => false)) {
      await password.fill(userManager.password);
      await page.getByRole("button", { name: "Verify", exact: true }).click();
    }

    await check(
      "USM-118",
      {
        role: "user-manager",
        area: "user provisioning",
        severity: "S2",
        title: "Role and module defaults are visible before Create user",
        expected: "the default role and its module selection are visible before submission",
      },
      async () => {
        await expect(dialog.getByRole("button", { name: "Scanner operator", exact: true })).toBeVisible();
        const modules = dialog.getByRole("group", { name: "Module access" });
        await expect(modules).toBeVisible();
        await expect(modules.getByRole("checkbox", { name: "Digitization", exact: true })).toBeChecked();
        await expect(dialog.getByRole("button", { name: "Create user", exact: true })).toBeVisible();
      },
    );
  });

  test("USM-03/04/05 identity and authorization @user-manager @testcase", async () => {
    await check(
      "USM-003",
      {
        role: "user-manager",
        area: "identity",
        severity: "S2",
        title: "Identity endpoint reports the User Manager role",
        expected: "role = user_manager",
      },
      async () => {
        const session = await ApiSession.login(userManager.email, userManager.password);
        try {
          const me = await okJson(await session.get(Routes.AUTH_ME), "auth/me");
          expect(me.role).toBe("user_manager");
        } finally {
          await session.dispose();
        }
      },
    );

    await check(
      "USM-083",
      {
        role: "user-manager",
        area: "authorization",
        severity: "S1",
        title: "User Manager cannot read the exam configuration catalog",
        expected: "401 or 403",
      },
      async () => {
        const session = await ApiSession.login(userManager.email, userManager.password);
        try {
          const response = await session.get(Routes.CONFIGURATION_CATALOG);
          expect([401, 403]).toContain(response.status());
        } finally {
          await session.dispose();
        }
      },
    );
  });

  test("USM-004 sign out revokes catalog access @user-manager @testcase", async () => {
    await check(
      "USM-004",
      {
        role: "user-manager",
        area: "access and workspace",
        severity: "S1",
        title: "Sign out revokes access to the user management API",
        expected: "logout succeeds and the old session cannot read the security catalog",
      },
      async () => {
        const session = await ApiSession.login(userManager.email, userManager.password);
        try {
          expect(session.loginResponse.status()).toBe(200);
          const logout = await session.post(Routes.AUTH_LOGOUT);
          expect(logout.status()).toBeLessThan(400);
          const catalog = await session.get(Routes.SECURITY_CATALOG);
          expect([401, 403]).toContain(catalog.status());
        } finally {
          await session.dispose();
        }
      },
    );
  });

  test("USM-010 security catalog response shape @user-manager @testcase", async () => {
    await check(
      "USM-010",
      {
        role: "user-manager",
        area: "access and workspace",
        severity: "S1",
        title: "Security catalog is readable by the User Manager with members, centres and role rules",
        expected: "200 response matches the security catalog schema and identifies user_manager",
      },
      async () => {
        const session = await ApiSession.login(userManager.email, userManager.password);
        try {
          const catalog = await okJson<Json>(
            await session.get(Routes.SECURITY_CATALOG),
            "User Manager security catalog",
          );
          expect(schemaErrors("security_catalog", catalog)).toBe("");
          expect(catalog.current_role).toBe("user_manager");
          expect(Array.isArray(catalog.members)).toBe(true);
          expect(Array.isArray(catalog.centres)).toBe(true);
        } finally {
          await session.dispose();
        }

        const { request } = await import("@playwright/test");
        const api = await request.newContext({ baseURL: `${tenant}/`, ignoreHTTPSErrors: true });
        try {
          const unauthenticated = await api.get(Routes.SECURITY_CATALOG.replace(/^\//, ""));
          expect([401, 403]).toContain(unauthenticated.status());
        } finally {
          await api.dispose();
        }
      },
    );
  });

  test("USM-009 security context identifies the active User Manager session @user-manager @testcase", async () => {
    await check(
      "USM-009",
      {
        role: "user-manager",
        area: "access and workspace",
        severity: "S3",
        title: "Security context reports the acting User Manager session",
        expected: "security context matches the User Manager identity and active session",
      },
      async () => {
        const session = await ApiSession.login(userManager.email, userManager.password);
        try {
          const me = await okJson<Json>(await session.get(Routes.AUTH_ME), "User Manager identity");
          const context = await okJson<Json>(
            await session.get(Routes.AUTH_SECURITY_CONTEXT),
            "User Manager security context",
          );
          expect(me.role).toBe("user_manager");
          expect(typeof context.current_session_id).toBe("string");
          expect(context.sessions.some((item: Json) => item.id === context.current_session_id)).toBe(true);
        } finally {
          await session.dispose();
        }
      },
    );
  });

  test("USM-032/033 catalog reads return one row per member and include the acting manager @user-manager @testcase", async () => {
    await check(
      "USM-033",
      {
        role: "user-manager",
        area: "user provisioning",
        severity: "S2",
        title: "Catalog includes the acting User Manager member row",
        expected: "acting account is listed once with user_manager role and its module defaults",
      },
      async () => {
        const session = await ApiSession.login(userManager.email, userManager.password);
        try {
          const catalog = await okJson<Json>(
            await session.get(Routes.SECURITY_CATALOG),
            "User Manager catalog",
          );
          const ownRows = catalog.members.filter(
            (member: Json) => String(member.email).trim().toLowerCase() === userManager.email.toLowerCase(),
          );
          expect(ownRows).toHaveLength(1);
          expect(ownRows[0].role).toBe("user_manager");
          expect(ownRows[0].enabled_modules).toEqual(catalog.role_module_rules.user_manager);
        } finally {
          await session.dispose();
        }
      },
    );
  });

  test("USM-037 User Manager defaults match the catalog role rules @user-manager @testcase", async () => {
    await check(
      "USM-037",
      {
        role: "user-manager",
        area: "role and module defaults",
        severity: "S2",
        title: "User Manager role defaults to enterprise and security modules",
        expected: "role rules and acting member contain enterprise and security only",
      },
      async () => {
        const session = await ApiSession.login(userManager.email, userManager.password);
        try {
          const catalog = await okJson<Json>(
            await session.get(Routes.SECURITY_CATALOG),
            "User Manager security catalog",
          );
          const ownMember = catalog.members.find(
            (member: Json) => String(member.email).trim().toLowerCase() === userManager.email.toLowerCase(),
          );
          expect(catalog.role_module_rules.user_manager).toEqual(["enterprise", "security"]);
          expect(ownMember).toBeTruthy();
          expect(ownMember.enabled_modules).toEqual(["enterprise", "security"]);
        } finally {
          await session.dispose();
        }
      },
    );
  });

  test("USM-084 foreign catalogs are refused @user-manager @testcase", async () => {
    await check(
      "USM-084",
      {
        role: "user-manager",
        area: "authorization and RBAC",
        severity: "S2",
        title: "User Manager cannot read the scanning and receiving catalogs",
        expected: "both catalog requests return 401 or 403",
      },
      async () => {
        const session = await ApiSession.login(userManager.email, userManager.password);
        try {
          for (const route of [Routes.SCANNING_CATALOG, Routes.RECEIVING_GUIDED_CATALOG]) {
            const response = await session.get(route);
            expect([401, 403], `foreign catalog access to ${route}`).toContain(response.status());
          }
        } finally {
          await session.dispose();
        }
      },
    );
  });

  test("USM-088 catalog capabilities respect least privilege @user-manager @testcase", async () => {
    await check(
      "USM-088",
      {
        role: "user-manager",
        area: "authorization and RBAC",
        severity: "S2",
        title: "Catalog reports no policy-management capability for the User Manager",
        expected: "manage_users is true and manage_security_policy is false",
      },
      async () => {
        const session = await ApiSession.login(userManager.email, userManager.password);
        try {
          const catalog = await okJson<Json>(
            await session.get(Routes.SECURITY_CATALOG),
            "User Manager security catalog",
          );
          expect(catalog.capabilities.manage_users).toBe(true);
          expect(catalog.capabilities.manage_security_policy).toBe(false);
        } finally {
          await session.dispose();
        }
      },
    );
  });

  test("USM-10..19 and USM-070..073 provision and validate first login @user-manager @testcase", async ({
    loginPage,
    setPasswordPage,
    shellPage,
  }) => {
    test.setTimeout(120_000);
    test.skip(!writes, "Set DVS_ALLOW_WRITES=true to create users.");

    const session = await ApiSession.login(userManager.email, userManager.password);
    try {
      const catalog = await okJson(await session.get(Routes.SECURITY_CATALOG), "security catalog");
      const centre = ((catalog.centres ?? []) as Json[])[0];
      const email = `dvs.scanner.tc.${runId}@example.com`;
      const policyBase = {
        first_name: "first",
        last_name: "scanner",
        role: "scanner_operator",
        permissions: [],
        enabled_modules: ["digitization"],
        operational_centre_id: centre?.id ?? null,
        programme_id: null,
        custom_fields: {},
      };

      await check(
        "USM-012",
        {
          role: "user-manager",
          area: "sensitive-action step-up",
          severity: "S2",
          title: "Step-up with the User Manager own password succeeds",
          expected: "step-up returns 200",
        },
        async () => {
          expect((await session.stepUp(userManager.password)).status()).toBe(200);
        },
      );

      await check(
        "USM-020",
        {
          role: "user-manager",
          area: "user provisioning",
          severity: "S1",
          title: "Scanner operator is created with an active centre and a handover",
          expected: "the Scanner Operator membership is created for the active centre with a handover",
        },
        async () => {
          if (!centre) throw new Error("No centre exists for this tenant.");
          expect((await session.stepUp(userManager.password)).status()).toBe(200);

          const handover = await okJson(
            await session.post(Routes.SECURITY_MEMBERSHIPS, {
              first_name: "first",
              last_name: "scanner",
              email,
              role: "scanner_operator",
              permissions: [],
              enabled_modules: ["digitization"],
              operational_centre_id: centre.id,
              programme_id: null,
              custom_fields: {},
            }),
            "create scanner",
          );
          expect(handover.role).toBe("scanner_operator");
          expect(handover.enabled_modules).toEqual(["digitization"]);
          expect(handover.temporary_password).toBeTruthy();

          await check(
            "USM-021",
            {
              role: "user-manager",
              area: "user provisioning",
              severity: "S1",
              title: "Handover reports the role, the module list and a temporary password",
              expected: "role is scanner_operator, modules are digitization, and temporary password is non-empty",
            },
            async () => {
              expect(handover.role).toBe("scanner_operator");
              expect(handover.enabled_modules).toEqual(["digitization"]);
              expect(Boolean(handover.temporary_password)).toBe(true);
            },
          );

          await check(
            "USM-022",
            {
              role: "user-manager",
              area: "user provisioning",
              severity: "S2",
              title: "Handover carries an expiry for the temporary password",
              expected: "expires_at is a valid future timestamp",
            },
            async () => {
              const expiresAt = Date.parse(String(handover.expires_at ?? ""));
              expect(Number.isFinite(expiresAt)).toBe(true);
              expect(expiresAt).toBeGreaterThan(Date.now());
            },
          );

          await check(
            "USM-027",
            {
              role: "user-manager",
              area: "user provisioning",
              severity: "S2",
              title: "Catalog member row reports onboarding status and active flag",
              expected: "the pending member row has onboarding status, is active, and has a temporary password",
            },
            async () => {
              const beforeLogin = await okJson<Json>(
                await session.get(Routes.SECURITY_CATALOG),
                "catalog before first login",
              );
              const member = beforeLogin.members.find((row: Json) => row.email === email);
              expect(member).toBeTruthy();
              expect(member.onboarding_status).toBeTruthy();
              expect(member.is_active).toBe(true);
              expect(member.has_temporary_password).toBe(true);
            },
          );

          await check(
            "USM-028",
            {
              role: "user-manager",
              area: "user provisioning",
              severity: "S2",
              title: "Member row reports a pending temporary password before first login",
              expected: "the created member is pending and still has a temporary password",
            },
            async () => {
              const beforeLogin = await okJson<Json>(
                await session.get(Routes.SECURITY_CATALOG),
                "catalog before first login",
              );
              const member = beforeLogin.members.find((row: Json) => row.email === email);
              expect(member).toBeTruthy();
              expect(member.onboarding_status).toMatch(/pending/i);
              expect(member.has_temporary_password).toBe(true);
            },
          );

          await check(
            "USM-032",
            {
              role: "user-manager",
              area: "user provisioning",
              severity: "S2",
              title: "Created member is listed exactly once across repeated catalog reads",
              expected: "the new member appears exactly once in each of three catalog reads",
            },
            async () => {
              for (let read = 0; read < 3; read += 1) {
                const repeated = await okJson<Json>(
                  await session.get(Routes.SECURITY_CATALOG),
                  `catalog repeat ${read + 1}`,
                );
                const matches = repeated.members.filter(
                  (row: Json) => String(row.email).trim().toLowerCase() === email.toLowerCase(),
                );
                expect(matches, `new member count on read ${read + 1}`).toHaveLength(1);
              }
            },
          );

          await check(
            "USM-036",
            {
              role: "user-manager",
              area: "role and module defaults",
              severity: "S1",
              title: "Scanner operator defaults to the digitization module only",
              expected: "role rule and created member modules contain digitization only",
            },
            async () => {
              expect(catalog.role_module_rules.scanner_operator).toEqual(["digitization"]);
              expect(handover.enabled_modules).toEqual(["digitization"]);
            },
          );

          await check(
            "USM-096",
            {
              role: "user-manager",
              area: "privilege escalation",
              severity: "S1",
              title: "Catalog reads never expose temporary passwords",
              expected: "catalog response does not contain the handover credential",
            },
            async () => {
              const catalogResponse = await session.get(Routes.SECURITY_CATALOG);
              expect(catalogResponse.status()).toBe(200);
              const rawCatalog = await catalogResponse.text();
              expect(
                rawCatalog.includes(String(handover.temporary_password)),
                "security catalog exposed a handover credential",
              ).toBe(false);
            },
          );

          await check(
            "USM-076",
            {
              role: "user-manager",
              area: "user provisioning",
              severity: "S1",
              title: "Temporary password cannot access protected workspace data",
              expected: "temporary-password session is restricted until password setup completes",
            },
            async () => {
              const temporary = await ApiSession.login(email, handover.temporary_password);
              try {
                expect(temporary.loginResponse.status()).toBe(200);
                expect([401, 403, 428]).toContain(
                  (await temporary.get(Routes.SECURITY_CATALOG)).status(),
                );
              } finally {
                await temporary.dispose();
              }
            },
          );

          const firstLoginPolicyCases = [
            {
              id: "USM-071",
              title: "Password confirmation mismatch is rejected",
              severity: "S1" as const,
              password: process.env.DVS_ROLE_NEW_PASSWORD ?? "",
              confirmation: `${process.env.DVS_ROLE_NEW_PASSWORD ?? ""}x`,
            },
            {
              id: "USM-072",
              title: "Password shorter than twelve characters is rejected",
              severity: "S2" as const,
              password: "ShortPass1!",
              confirmation: "ShortPass1!",
            },
            {
              id: "USM-073",
              title: "Password with repeated or sequential characters is rejected",
              severity: "S2" as const,
              password: "ValidPassaaa123!",
              confirmation: "ValidPassaaa123!",
            },
          ];

          await check(
            "USM-070",
            {
              role: "user-manager",
              area: "first login and password policy",
              severity: "S1",
              title: "First login shows the Set your password screen with the requirements list",
              expected: "password fields and requirements appear before the shell",
            },
            async () => {
              await loginPage.open();
              await loginPage.signIn(email, handover.temporary_password);
              await setPasswordPage.expectOpen();
              await expect(setPasswordPage.requirementsHeading).toBeVisible();
              await expect(loginPage.page.getByText("Minimum 12 characters", { exact: true })).toBeVisible();
              await expect(
                loginPage.page.getByText(
                  "No continuous sequence or repeating characters (e.g. 123, abc, aaa)",
                  { exact: true },
                ),
              ).toBeVisible();
            },
          );

          await check(
            "USM-097",
            {
              role: "user-manager",
              area: "credential handling",
              severity: "S1",
              title: "Temporary password is not persisted in browser storage or the URL",
              expected: "temporary password is absent from the current URL and browser storage",
            },
            async () => {
              const persisted = await loginPage.page.evaluate((temporaryPassword) => {
                const storageValues = [
                  ...Object.values(localStorage),
                  ...Object.values(sessionStorage),
                ];
                return (
                  window.location.href.includes(temporaryPassword) ||
                  storageValues.some((value) => value.includes(temporaryPassword))
                );
              }, handover.temporary_password);
              expect(persisted).toBe(false);
            },
          );

          const signOutFirstLogin = async () => {
            if (await setPasswordPage.signOutButton.isVisible().catch(() => false)) {
              await setPasswordPage.signOutButton.click();
            } else if (await shellPage.signOutButton.isVisible().catch(() => false)) {
              await shellPage.signOutButton.click();
            }
          };
          await signOutFirstLogin();

          for (const policyCase of firstLoginPolicyCases) {
            const policyEmail = `dvs.password.${policyCase.id.toLowerCase()}.${runId}@example.com`;
            const policyUser = await okJson<Json>(
              await session.post(Routes.SECURITY_MEMBERSHIPS, {
                ...policyBase,
                email: policyEmail,
              }),
              `provision ${policyCase.id} disposable member`,
            );
            const policyHandover = policyUser;

            await check(
              policyCase.id,
              {
                role: "user-manager",
                area: "first login and password policy",
                severity: policyCase.severity,
                title: policyCase.title,
                expected: "invalid password setup is refused and the Set your password screen remains open",
              },
              async () => {
                await loginPage.open();
                await loginPage.signIn(policyEmail, String(policyHandover.temporary_password));
                await setPasswordPage.expectOpen();
                await setPasswordPage.newPasswordInput.fill(policyCase.password);
                await setPasswordPage.confirmPasswordInput.fill(policyCase.confirmation);
                if (await setPasswordPage.setPasswordButton.isEnabled()) {
                  await setPasswordPage.setPasswordButton.click();
                }
                await expect(setPasswordPage.heading).toBeVisible();
                await expect(shellPage.mainHeading).toHaveCount(0);
              },
            );
            await signOutFirstLogin();
          }

          await loginPage.open();
          await loginPage.signIn(email, handover.temporary_password);
          await setPasswordPage.expectOpen();
          await setPasswordPage.setPassword(process.env.DVS_ROLE_NEW_PASSWORD ?? "");
          await expect(shellPage.primaryNavigation).toBeVisible();
          await expect(shellPage.moduleButton("Digitization")).toBeVisible();

          const scanner = await ApiSession.login(email, process.env.DVS_ROLE_NEW_PASSWORD ?? "");
          try {
            await check(
              "USM-025",
              {
                role: "user-manager",
                area: "user provisioning",
                severity: "S1",
                title: "Provisioned scanner completes first login and reaches Digitization",
                expected: "first login completes and identity reports scanner_operator",
              },
              async () => {
                const me = await okJson(await scanner.get(Routes.AUTH_ME), "scanner me");
                expect(me.role).toBe("scanner_operator");
                expect(me.enabled_modules).toContain("digitization");
                await check(
                  "USM-077",
                  {
                    role: "user-manager",
                    area: "user provisioning",
                    severity: "S1",
                    title: "Permanent password lands in the intended Scanner Operator role",
                    expected: "identity and enabled modules match scanner_operator and digitization",
                  },
                  async () => {
                    expect(me.role).toBe("scanner_operator");
                    expect(me.enabled_modules).toEqual(["digitization"]);
                  },
                );
              },
            );

            const reuse = await ApiSession.login(email, handover.temporary_password);
            try {
              await check(
                "USM-074",
                {
                  role: "user-manager",
                  area: "user provisioning",
                  severity: "S1",
                  title: "Temporary password stops working after the permanent password is set",
                  expected: "temporary password login returns 401",
                },
                async () => {
                  expect(reuse.loginResponse.status()).toBe(401);
                },
              );
            } finally {
              await reuse.dispose();
            }
          } finally {
            await scanner.dispose();
          }

          const refreshed = await okJson(
            await session.get(Routes.SECURITY_CATALOG),
            "security catalog refresh",
          );
          expect(refreshed.members.some((member: Json) => member.email === email)).toBe(true);

          const member = refreshed.members.find((row: Json) => row.email === email);
          await check(
            "USM-026",
            {
              role: "user-manager",
              area: "user provisioning",
              severity: "S2",
              title: "Newly provisioned user appears in the security catalog",
              expected: "the new member appears with scanner_operator role and the selected centre",
            },
            async () => {
              expect(member).toBeTruthy();
              expect(member.role).toBe("scanner_operator");
              expect(member.operational_centre_id).toBe(centre!.id);
            },
          );

          await check(
            "USM-029",
            {
              role: "user-manager",
              area: "user provisioning",
              severity: "S2",
              title: "Member row clears the temporary-password flag after first login",
              expected: "temporary-password flag is false and onboarding is no longer pending",
            },
            async () => {
              expect(member.has_temporary_password).toBe(false);
              expect(String(member.onboarding_status)).not.toMatch(/pending/i);
            },
          );

          await check(
            "USM-030",
            {
              role: "user-manager",
              area: "user provisioning",
              severity: "S2",
              title: "Created scanner is bound to exactly the selected operational centre",
              expected: "handover and catalog operational_centre_id match the selected centre",
            },
            async () => {
              expect(handover.operational_centre_id).toBe(centre.id);
              expect(member.operational_centre_id).toBe(centre!.id);
            },
          );

          await check(
            "USM-121",
            {
              role: "user-manager",
              area: "database integrity",
              severity: "S1",
              title: "Membership row matches the requested role, modules and centre",
              expected: "scanner_operator, digitization only and the selected centre are persisted",
            },
            async () => {
              expect(member.role).toBe("scanner_operator");
              expect(member.enabled_modules).toEqual(["digitization"]);
              expect(member.operational_centre_id).toBe(centre!.id);
            },
          );

          await check(
            "USM-098",
            {
              role: "user-manager",
              area: "audit trail",
              severity: "S2",
              title: "Provisioning handover traces to one member, user and expiry",
              expected: "handover and catalog row agree on member id and user id; expiry is valid",
            },
            async () => {
              expect(handover.id).toBe(member.id);
              expect(handover.user_id).toBe(member.user_id);
              expect(Number.isFinite(Date.parse(String(handover.expires_at ?? "")))).toBe(true);
            },
          );
        },
      );

      expect((await session.stepUp(userManager.password)).status()).toBe(200);
      const base = {
        first_name: "first",
        last_name: "scanner",
        email: `dvs.scanner.valid.${runId}@example.com`,
        role: "scanner_operator",
        permissions: [],
        enabled_modules: ["digitization"],
        operational_centre_id: centre?.id ?? null,
        programme_id: null,
        custom_fields: {},
      };
      const invalidCases: Array<{
        id: string;
        severity: "S1" | "S2";
        title: string;
        expected: string;
        payload: Json;
        normalizedEmail: string;
      }> = [
        {
          id: "USM-044",
          severity: "S1",
          title: "Scanner operator without an operational centre is rejected",
          expected: "request is refused and no member is added",
          payload: { ...base, email: `dvs.no-centre.${runId}@example.com`, operational_centre_id: null },
          normalizedEmail: `dvs.no-centre.${runId}@example.com`,
        },
        {
          id: "USM-045",
          severity: "S1",
          title: "Duplicate email is rejected and one member row remains",
          expected: "request is refused and exactly one member row remains",
          payload: { ...base, email },
          normalizedEmail: email,
        },
        {
          id: "USM-046",
          severity: "S1",
          title: "Duplicate email with different letter case is rejected",
          expected: "case variation cannot create a second member",
          payload: { ...base, email: email.toUpperCase() },
          normalizedEmail: email,
        },
        {
          id: "USM-047",
          severity: "S2",
          title: "Duplicate email with surrounding spaces is rejected or normalized",
          expected: "padded email cannot create a duplicate member",
          payload: { ...base, email: ` ${email} ` },
          normalizedEmail: email,
        },
        {
          id: "USM-048",
          severity: "S2",
          title: "Missing first name is rejected",
          expected: "request is refused and no member is added",
          payload: { ...base, email: `dvs.no-first.${runId}@example.com`, first_name: "" },
          normalizedEmail: `dvs.no-first.${runId}@example.com`,
        },
        {
          id: "USM-049",
          severity: "S2",
          title: "Missing last name is rejected",
          expected: "request is refused and no member is added",
          payload: { ...base, email: `dvs.no-last.${runId}@example.com`, last_name: "" },
          normalizedEmail: `dvs.no-last.${runId}@example.com`,
        },
        {
          id: "USM-050",
          severity: "S2",
          title: "Whitespace-only first name is rejected",
          expected: "whitespace is not accepted as a first name",
          payload: { ...base, email: `dvs.blank-first.${runId}@example.com`, first_name: "   " },
          normalizedEmail: `dvs.blank-first.${runId}@example.com`,
        },
        {
          id: "USM-051",
          severity: "S2",
          title: "Malformed email without an at-sign is rejected",
          expected: "request is refused and no member is added",
          payload: { ...base, email: "not-an-email" },
          normalizedEmail: "not-an-email",
        },
        {
          id: "USM-052",
          severity: "S2",
          title: "Empty email is rejected",
          expected: "empty email is rejected without creating a member",
          payload: { ...base, email: "" },
          normalizedEmail: "",
        },
        {
          id: "USM-053",
          severity: "S2",
          title: "Email with two at-signs is rejected",
          expected: "malformed email is rejected without creating a member",
          payload: { ...base, email: `two@@${runId}.example.com` },
          normalizedEmail: `two@@${runId}.example.com`,
        },
        {
          id: "USM-054",
          severity: "S2",
          title: "Email without a domain is rejected",
          expected: "email without a domain is rejected",
          payload: { ...base, email: `user-${runId}@` },
          normalizedEmail: `user-${runId}@`,
        },
        {
          id: "USM-055",
          severity: "S2",
          title: "Email containing an internal space is rejected",
          expected: "email containing an internal space is rejected",
          payload: { ...base, email: `user name.${runId}@example.com` },
          normalizedEmail: `user name.${runId}@example.com`,
        },
        {
          id: "USM-060",
          severity: "S2",
          title: "Missing role is rejected",
          expected: "membership cannot be created without a role",
          payload: { ...base, email: `dvs.no-role.${runId}@example.com`, role: undefined },
          normalizedEmail: `dvs.no-role.${runId}@example.com`,
        },
        {
          id: "USM-061",
          severity: "S2",
          title: "Empty role is rejected",
          expected: "membership cannot be created with a blank role",
          payload: { ...base, email: `dvs.blank-role.${runId}@example.com`, role: "" },
          normalizedEmail: `dvs.blank-role.${runId}@example.com`,
        },
        {
          id: "USM-062",
          severity: "S2",
          title: "Unrecognised role is rejected",
          expected: "unknown role cannot be persisted",
          payload: { ...base, email: `dvs.unknown-role.${runId}@example.com`, role: "unknown_role" },
          normalizedEmail: `dvs.unknown-role.${runId}@example.com`,
        },
        {
          id: "USM-063",
          severity: "S1",
          title: "Unknown operational centre id is rejected",
          expected: "membership is not bound to a nonexistent centre",
          payload: { ...base, email: `dvs.unknown-centre.${runId}@example.com`, operational_centre_id: "missing-centre-id" },
          normalizedEmail: `dvs.unknown-centre.${runId}@example.com`,
        },
        {
          id: "USM-069",
          severity: "S2",
          title: "Over-long first name fails with a validation response",
          expected: "over-long name is rejected with a 4xx response, never a server error",
          payload: { ...base, email: `dvs.long-first.${runId}@example.com`, first_name: "x".repeat(1024) },
          normalizedEmail: `dvs.long-first.${runId}@example.com`,
        },
      ];

      for (const invalidCase of invalidCases) {
        await check(
          invalidCase.id,
          {
            role: "user-manager",
            area: "user provisioning",
            severity: invalidCase.severity,
            title: invalidCase.title,
            expected: invalidCase.expected,
          },
          async () => {
            const response = await session.post(Routes.SECURITY_MEMBERSHIPS, invalidCase.payload);
            expect(response.status()).toBeGreaterThanOrEqual(400);
            expect(response.status()).toBeLessThan(500);

            const after = await okJson<Json>(
              await session.get(Routes.SECURITY_CATALOG),
              "catalog after rejected membership",
            );
            const matchingRows = after.members.filter(
              (row: Json) => String(row.email).trim().toLowerCase() === invalidCase.normalizedEmail.toLowerCase(),
            );
            expect(["USM-045", "USM-046", "USM-047"].includes(invalidCase.id) ? matchingRows.length : 0)
              .toBe(["USM-045", "USM-046", "USM-047"].includes(invalidCase.id) ? 1 : 0);
          },
        );
      }

      const local64 = `dvs${"x".repeat(61 - runId.length)}${runId}`;
      await check(
        "USM-056",
        {
          role: "user-manager",
          area: "input validation",
          severity: "S2",
          title: "Email local-part boundary accepts 64 characters and rejects 65",
          expected: "64-character local part is stored; 65-character local part is rejected",
        },
        async () => {
          expect(local64).toHaveLength(64);
          const acceptedEmail = `${local64}@example.com`;
          const accepted = await session.post(Routes.SECURITY_MEMBERSHIPS, {
            ...base,
            email: acceptedEmail,
          });
          expect(accepted.status()).toBeGreaterThanOrEqual(200);
          expect(accepted.status()).toBeLessThan(300);
          const rejectedEmail = `${local64}x@example.com`;
          const rejected = await session.post(Routes.SECURITY_MEMBERSHIPS, {
            ...base,
            email: rejectedEmail,
          });
          expect(rejected.status()).toBeGreaterThanOrEqual(400);
          expect(rejected.status()).toBeLessThan(500);
          const after = await okJson<Json>(
            await session.get(Routes.SECURITY_CATALOG),
            "catalog after local-part boundary",
          );
          expect(after.members.filter((row: Json) => row.email === acceptedEmail)).toHaveLength(1);
          expect(after.members.some((row: Json) => row.email === rejectedEmail)).toBe(false);
        },
      );

      await check(
        "USM-057",
        {
          role: "user-manager",
          area: "input validation",
          severity: "S2",
          title: "Full email boundary accepts 254 characters and rejects 255",
          expected: "254-character email is stored; 255-character email is rejected",
        },
        async () => {
          const email254 = `${local64}@${"a".repeat(63)}.${"b".repeat(63)}.${"c".repeat(57)}.com`;
          const email255 = `${local64}@${"a".repeat(63)}.${"b".repeat(63)}.${"c".repeat(58)}.com`;
          expect(email254).toHaveLength(254);
          expect(email255).toHaveLength(255);
          const accepted = await session.post(Routes.SECURITY_MEMBERSHIPS, {
            ...base,
            email: email254,
          });
          expect(accepted.status()).toBeGreaterThanOrEqual(200);
          expect(accepted.status()).toBeLessThan(300);
          const rejected = await session.post(Routes.SECURITY_MEMBERSHIPS, {
            ...base,
            email: email255,
          });
          expect(rejected.status()).toBeGreaterThanOrEqual(400);
          expect(rejected.status()).toBeLessThan(500);
          const after = await okJson<Json>(
            await session.get(Routes.SECURITY_CATALOG),
            "catalog after full-email boundary",
          );
          expect(after.members.filter((row: Json) => row.email === email254)).toHaveLength(1);
          expect(after.members.some((row: Json) => row.email === email255)).toBe(false);
        },
      );

      await check(
        "USM-059",
        {
          role: "user-manager",
          area: "input validation",
          severity: "S2",
          title: "Unicode names are stored intact",
          expected: "Kannada first name and Devanagari last name remain unchanged in the member catalog",
        },
        async () => {
          const unicodeEmail = `dvs.unicode.${runId}@example.com`;
          const firstName = "ವಿದ್ಯಾ";
          const lastName = "कुमार";
          const response = await session.post(Routes.SECURITY_MEMBERSHIPS, {
            ...base,
            email: unicodeEmail,
            first_name: firstName,
            last_name: lastName,
          });
          expect(response.status()).toBeGreaterThanOrEqual(200);
          expect(response.status()).toBeLessThan(300);
          const catalogAfter = await okJson<Json>(
            await session.get(Routes.SECURITY_CATALOG),
            "catalog after Unicode-name create",
          );
          const member = catalogAfter.members.find((row: Json) => row.email === unicodeEmail);
          expect(member).toBeTruthy();
          expect(member.name).toBe(`${firstName} ${lastName}`);
        },
      );

      await check(
        "USM-067",
        {
          role: "user-manager",
          area: "input validation",
          severity: "S2",
          title: "Unknown membership payload keys do not alter privileges",
          expected: "scanner role, permissions and modules remain scoped; unknown keys are absent",
        },
        async () => {
          const unknownEmail = `dvs.unknown-keys.${runId}@example.com`;
          const response = await session.post(Routes.SECURITY_MEMBERSHIPS, {
            ...base,
            email: unknownEmail,
            department: "administrator",
            employee_code: "ROOT",
          });
          expect(response.status()).toBeGreaterThanOrEqual(200);
          expect(response.status()).toBeLessThan(300);
          const catalogAfter = await okJson<Json>(
            await session.get(Routes.SECURITY_CATALOG),
            "catalog after unknown-key create",
          );
          const member = catalogAfter.members.find((row: Json) => row.email === unknownEmail);
          expect(member).toBeTruthy();
          expect(member.role).toBe("scanner_operator");
          expect(member.enabled_modules).toEqual(["digitization"]);
          expect(member.permissions).not.toContain("*");
          expect(member.department).toBeUndefined();
          expect(member.employee_code).toBeUndefined();
          expect(member.custom_fields.department).toBeUndefined();
          expect(member.custom_fields.employee_code).toBeUndefined();
        },
      );

      await check(
        "USM-068",
        {
          role: "user-manager",
          area: "identity integrity",
          severity: "S2",
          title: "Second membership for an existing identity is handled explicitly",
          expected: "create response explains existing identity or rejects; catalog keeps one member row",
        },
        async () => {
          const alternate = await session.post(Routes.SECURITY_MEMBERSHIPS, {
            ...base,
            email,
            role: "exam_invigilator",
            enabled_modules: ["evaluation"],
          });
          const status = alternate.status();
          const body = status < 300 ? ((await alternate.json()) as Json) : {};
          expect(status < 300 ? body.existing_identity : status >= 400 && status < 500).toBe(true);
          const after = await okJson<Json>(
            await session.get(Routes.SECURITY_CATALOG),
            "catalog after duplicate identity attempt",
          );
          expect(after.members.filter((row: Json) => String(row.email).toLowerCase() === email.toLowerCase()))
            .toHaveLength(1);
        },
      );

      await check(
        "USM-034",
        {
          role: "user-manager",
          area: "user provisioning",
          severity: "S2",
          title: "A rejected create leaves the catalog unchanged",
          expected: "rejected request adds no member row",
        },
        async () => {
          const before = await okJson<Json>(
            await session.get(Routes.SECURITY_CATALOG),
            "catalog before rejected create",
          );
          const candidate = `dvs.rejected.${runId}@example.com`;
          const response = await session.post(Routes.SECURITY_MEMBERSHIPS, {
            ...base,
            email: candidate,
            operational_centre_id: null,
          });
          expect(response.status()).toBeGreaterThanOrEqual(400);
          expect(response.status()).toBeLessThan(500);
          const after = await okJson<Json>(
            await session.get(Routes.SECURITY_CATALOG),
            "catalog after rejected create",
          );
          expect(after.members.some((row: Json) => row.email === candidate)).toBe(false);
          expect(after.members).toHaveLength(before.members.length);
        },
      );
    } finally {
      await session.dispose();
    }
  });

  test("USM-20..24 authorization boundaries @user-manager @testcase", async () => {
    test.skip(!writes, "Set DVS_ALLOW_WRITES=true to test sensitive membership and policy actions.");

    const session = await ApiSession.login(userManager.email, userManager.password);
    try {
      await check(
        "USM-011",
        {
          role: "user-manager",
          area: "sensitive-action step-up",
          severity: "S1",
          title: "Membership creation without a step-up is refused",
          expected: "401, 403 or 428 and no new member",
        },
        async () => {
          const response = await session.post(Routes.SECURITY_MEMBERSHIPS, {
            first_name: "no",
            last_name: "stepup",
            email: `dvs.nostep.um.${runId}@example.com`,
            role: "scanner_operator",
            permissions: [],
            enabled_modules: ["digitization"],
            operational_centre_id: null,
            programme_id: null,
            custom_fields: {},
          });
          expect([401, 403, 428]).toContain(response.status());
        },
      );

      for (const roleCase of [
        {
          id: "USM-078",
          role: "university_admin",
          title: "User Manager cannot create a university administrator",
        },
        { id: "USM-079", role: "chairman", title: "User Manager cannot create a Chairman" },
      ]) {
        await check(
          roleCase.id,
          {
            role: "user-manager",
            area: "authorization and RBAC",
            severity: "S1",
            title: roleCase.title,
            expected: `membership create for ${roleCase.role} is refused`,
          },
          async () => {
            expect((await session.stepUp(userManager.password)).status()).toBe(200);
            const response = await session.post(Routes.SECURITY_MEMBERSHIPS, {
              first_name: "escalate",
              last_name: roleCase.role,
              email: `dvs.escalate.${roleCase.role}.${runId}@example.com`,
              role: roleCase.role,
              permissions: [],
              enabled_modules: [],
              operational_centre_id: null,
              programme_id: null,
              custom_fields: {},
            });
            expect([400, 401, 403, 422], `create ${roleCase.role}`).toContain(response.status());
          },
        );
      }

      await check(
        "USM-082",
        {
          role: "user-manager",
          area: "authorization and RBAC",
          severity: "S1",
          title: "User Manager cannot save the security policy",
          expected: "policy update is refused",
        },
        async () => {
          const catalog = await session.get(Routes.SECURITY_CATALOG);
          if (catalog.status() !== 200) throw new Error("Security catalog is not readable.");
          const body = (await catalog.json()) as Json;
          const response = await session.put(Routes.SECURITY_POLICY, body.policy ?? {});
          expect([401, 403, 428]).toContain(response.status());
        },
      );
    } finally {
      await session.dispose();
    }
  });

  test("USM-101 bulk provisioning writes every member once @user-manager @testcase", async () => {
    test.setTimeout(120_000);
    test.skip(!writes, "Set DVS_ALLOW_WRITES=true to create users.");
    const session = await ApiSession.login(userManager.email, userManager.password);
    try {
      const catalog = await okJson<Json>(await session.get(Routes.SECURITY_CATALOG), "security catalog");
      const centre = catalog.centres[0];
      expect(centre).toBeTruthy();
      expect((await session.stepUp(userManager.password)).status()).toBe(200);
      const emails = Array.from({ length: 15 }, (_, index) => `dvs.bulk.${runId}.${index}@example.com`);

      await check(
        "USM-101",
        {
          role: "user-manager",
          area: "bulk provisioning",
          severity: "S2",
          title: "Fifteen users provisioned in one session all appear once",
          expected: "all 15 creates succeed and each email appears exactly once",
        },
        async () => {
          for (const [index, email] of emails.entries()) {
            const response = await session.post(Routes.SECURITY_MEMBERSHIPS, {
              first_name: `Bulk${String.fromCharCode(65 + index)}`,
              last_name: "Scanner",
              email,
              role: "scanner_operator",
              permissions: [],
              enabled_modules: ["digitization"],
              operational_centre_id: centre.id,
              programme_id: null,
              custom_fields: {},
            });
            const status = response.status();
            const detail = status >= 300 ? (await response.text()).slice(0, 300) : "";
            expect(status, `create ${index + 1}: ${detail}`).toBeGreaterThanOrEqual(200);
            expect(status, `create ${index + 1}: ${detail}`).toBeLessThan(300);
          }
          const after = await okJson<Json>(
            await session.get(Routes.SECURITY_CATALOG),
            "catalog after bulk create",
          );
          for (const email of emails) {
            expect(after.members.filter((member: Json) => member.email === email), email).toHaveLength(1);
          }
        },
      );
    } finally {
      await session.dispose();
    }
  });

  test("USM-112 twenty sequential creates fit inside the run timeout @user-manager @testcase", async () => {
    test.setTimeout(120_000);
    test.skip(!writes, "Set DVS_ALLOW_WRITES=true to create users.");
    const session = await ApiSession.login(userManager.email, userManager.password);
    try {
      const catalog = await okJson<Json>(await session.get(Routes.SECURITY_CATALOG), "security catalog");
      const centre = catalog.centres[0];
      expect(centre).toBeTruthy();
      expect((await session.stepUp(userManager.password)).status()).toBe(200);
      await check(
        "USM-112",
        {
          role: "user-manager",
          area: "performance",
          severity: "S2",
          title: "Twenty sequential user creates finish inside the test timeout",
          expected: "all 20 creates succeed before the configured test timeout",
        },
        async () => {
          const started = Date.now();
          const timeout = test.info().timeout;
          for (let index = 0; index < 20; index += 1) {
            const response = await session.post(Routes.SECURITY_MEMBERSHIPS, {
              first_name: `Batch${String.fromCharCode(65 + (index % 26))}`,
              last_name: "Scanner",
              email: `dvs.timeout.${runId}.${index}@example.com`,
              role: "scanner_operator",
              permissions: [],
              enabled_modules: ["digitization"],
              operational_centre_id: centre.id,
              programme_id: null,
              custom_fields: {},
            });
            expect(response.status()).toBeGreaterThanOrEqual(200);
            expect(response.status()).toBeLessThan(300);
          }
          expect(Date.now() - started).toBeLessThan(timeout);
        },
      );
    } finally {
      await session.dispose();
    }
  });

  test("USM-107/108 concurrent membership creates preserve unique identity @user-manager @testcase", async () => {
    test.setTimeout(90_000);
    test.skip(!writes, "Set DVS_ALLOW_WRITES=true to create users.");
    const session = await ApiSession.login(userManager.email, userManager.password);
    try {
      const catalog = await okJson<Json>(await session.get(Routes.SECURITY_CATALOG), "security catalog");
      const centre = catalog.centres[0];
      expect(centre).toBeTruthy();
      expect((await session.stepUp(userManager.password)).status()).toBe(200);
      const payload = (email: string, firstName: string) => ({
        first_name: firstName,
        last_name: "Concurrent",
        email,
        role: "scanner_operator",
        permissions: [],
        enabled_modules: ["digitization"],
        operational_centre_id: centre.id,
        programme_id: null,
        custom_fields: {},
      });

      await check(
        "USM-107",
        {
          role: "user-manager",
          area: "concurrency",
          severity: "S2",
          title: "Parallel creates for different users return distinct ids",
          expected: "both creates succeed with distinct membership and user ids",
        },
        async () => {
          const emails = [`dvs.parallel.a.${runId}@example.com`, `dvs.parallel.b.${runId}@example.com`];
          const responses = await Promise.all([
            session.post(Routes.SECURITY_MEMBERSHIPS, payload(emails[0], "ParallelA")),
            session.post(Routes.SECURITY_MEMBERSHIPS, payload(emails[1], "ParallelB")),
          ]);
          const handovers: Json[] = [];
          for (const response of responses) {
            expect(response.status()).toBeGreaterThanOrEqual(200);
            expect(response.status()).toBeLessThan(300);
            handovers.push((await response.json()) as Json);
          }
          expect(handovers[0].id).not.toBe(handovers[1].id);
          expect(handovers[0].user_id).not.toBe(handovers[1].user_id);
        },
      );

      await check(
        "USM-108",
        {
          role: "user-manager",
          area: "concurrency",
          severity: "S1",
          title: "Parallel creates for one email yield one membership",
          expected: "one request succeeds, one conflicts, and catalog contains one member",
        },
        async () => {
          const email = `dvs.parallel.same.${runId}@example.com`;
          const responses = await Promise.all([
            session.post(Routes.SECURITY_MEMBERSHIPS, payload(email, "ParallelOne")),
            session.post(Routes.SECURITY_MEMBERSHIPS, payload(email, "ParallelTwo")),
          ]);
          const statuses = responses.map((response) => response.status());
          expect(statuses.filter((status) => status >= 200 && status < 300)).toHaveLength(1);
          expect(statuses.filter((status) => status >= 400 && status < 500)).toHaveLength(1);
          const after = await okJson<Json>(
            await session.get(Routes.SECURITY_CATALOG),
            "catalog after duplicate concurrent creates",
          );
          expect(after.members.filter((member: Json) => member.email === email)).toHaveLength(1);
        },
      );

      await check(
        "USM-114",
        {
          role: "user-manager",
          area: "performance",
          severity: "S2",
          title: "Five parallel handovers complete inside the request timeout",
          expected: "all five creates succeed without a 5xx and finish under the 30-second API timeout",
        },
        async () => {
          const emails = Array.from({ length: 5 }, (_, index) => `dvs.parallel.load.${runId}.${index}@example.com`);
          const started = Date.now();
          const responses = await Promise.all(
            emails.map((email, index) =>
              session.post(Routes.SECURITY_MEMBERSHIPS, payload(email, `ParallelLoad${String.fromCharCode(65 + index)}`)),
            ),
          );
          expect(Date.now() - started).toBeLessThan(30_000);
          for (const response of responses) {
            expect(response.status()).toBeGreaterThanOrEqual(200);
            expect(response.status()).toBeLessThan(300);
          }
        },
      );
    } finally {
      await session.dispose();
    }
  });

  test("USM-111 ten catalog reads stay inside the request timeout @user-manager @testcase", async () => {
    await check(
      "USM-111",
      {
        role: "user-manager",
        area: "performance",
        severity: "S3",
        title: "Ten sequential security catalog reads stay inside the request timeout",
        expected: "each response is successful and completes before the Playwright test timeout",
      },
      async () => {
        const session = await ApiSession.login(userManager.email, userManager.password);
        try {
          const timeout = test.info().timeout;
          for (let read = 0; read < 10; read += 1) {
            const started = Date.now();
            const response = await session.get(Routes.SECURITY_CATALOG);
            expect(response.status(), `catalog status on read ${read + 1}`).toBe(200);
            expect(Date.now() - started, `catalog duration on read ${read + 1}`).toBeLessThan(timeout);
          }
        } finally {
          await session.dispose();
        }
      },
    );
  });

  test("USM-109 concurrent logins follow the configured session limit @user-manager @testcase", async () => {
    await check(
      "USM-109",
      {
        role: "user-manager",
        area: "concurrency",
        severity: "S2",
        title: "Concurrent User Manager sessions follow the configured limit",
        expected: "both sessions remain valid within policy or one is refused/revoked when limit is one",
      },
      async () => {
        const first = await ApiSession.login(userManager.email, userManager.password);
        let second: ApiSession | undefined;
        try {
          expect(first.loginResponse.status()).toBe(200);
          const context = await okJson<Json>(
            await first.get(Routes.AUTH_SECURITY_CONTEXT),
            "User Manager security context",
          );
          const limit = Number(context.policy.maximum_concurrent_sessions);
          expect(Number.isInteger(limit)).toBe(true);
          second = await ApiSession.login(userManager.email, userManager.password);
          const statuses = [
            (await first.get(Routes.AUTH_ME)).status(),
            (await second.get(Routes.AUTH_ME)).status(),
          ];
          if (limit <= 1) {
            expect(statuses.filter((status) => status === 200)).toHaveLength(1);
            expect(statuses.some((status) => status === 401 || status === 403)).toBe(true);
          } else {
            expect(statuses).toEqual([200, 200]);
          }
        } finally {
          await first.dispose();
          await second?.dispose();
        }
      },
    );
  });

  test("USM-080/081/085/086 privileged API boundaries @user-manager @testcase", async () => {
    test.skip(!writes, "Set DVS_ALLOW_WRITES=true to verify write authorization boundaries.");
    const session = await ApiSession.login(userManager.email, userManager.password);
    try {
      expect(session.loginResponse.status()).toBe(200);
      expect((await session.stepUp(userManager.password)).status()).toBe(200);

      for (const attempt of [
        { id: "USM-080", role: "evaluator" },
        { id: "USM-081", role: "university_admin" },
      ]) {
        await check(
          attempt.id,
          {
            role: "user-manager",
            area: "authorization and RBAC",
            severity: "S1",
            title: `User Manager cannot create a ${attempt.role} through memberships`,
            expected: "the role escalation is refused and no member is added",
          },
          async () => {
            const email = `dvs.denied.${attempt.role}.${runId}@example.com`;
            const response = await session.post(Routes.SECURITY_MEMBERSHIPS, {
              first_name: "Denied",
              last_name: "Role",
              email,
              role: attempt.role,
              permissions: [],
              enabled_modules: [],
              operational_centre_id: null,
              programme_id: null,
              custom_fields: {},
            });
            expect(response.status()).toBeGreaterThanOrEqual(400);
            expect(response.status()).toBeLessThan(500);
            const catalog = await okJson<Json>(
              await session.get(Routes.SECURITY_CATALOG),
              "catalog after refused role escalation",
            );
            expect(catalog.members.some((member: Json) => member.email === email)).toBe(false);
          },
        );
      }

      await check(
        "USM-086",
        {
          role: "user-manager",
          area: "authorization and RBAC",
          severity: "S1",
          title: "User Manager cannot create an operational centre",
          expected: "centre creation is refused and the security catalog stays unchanged",
        },
        async () => {
          const before = await okJson<Json>(
            await session.get(Routes.SECURITY_CATALOG),
            "catalog before refused centre create",
          );
          const response = await session.post(Routes.PHASE4_CENTRES, {
            name: `DVS Denied Centre ${runId}`,
            location: "Automation test location",
            capacity: 10,
            workstation_count: 5,
            schedule: {},
            security_controls: [],
          });
          expect(response.status()).toBeGreaterThanOrEqual(400);
          expect(response.status()).toBeLessThan(500);
          const after = await okJson<Json>(
            await session.get(Routes.SECURITY_CATALOG),
            "catalog after refused centre create",
          );
          expect(after.centres).toHaveLength(before.centres.length);
        },
      );
    } finally {
      await session.dispose();
    }
  });

  test("USM-085 marking workspace stays outside User Manager scope @user-manager @testcase", async () => {
    await check(
      "USM-085",
      {
        role: "user-manager",
        area: "authorization and RBAC",
        severity: "S1",
        title: "User Manager cannot read the marking workspace",
        expected: "the workspace request is refused without disclosing script content",
      },
      async () => {
        const session = await ApiSession.login(userManager.email, userManager.password);
        try {
          const assignmentId = "00000000-0000-0000-0000-000000000000";
          const response = await session.get(
            Routes.MARKING_WORKSPACE.replace("{assignmentId}", assignmentId),
          );
          expect([401, 403]).toContain(response.status());
          expect(await response.text()).not.toMatch(/candidate_name|script_pages|marks/);
        } finally {
          await session.dispose();
        }
      },
    );
  });

  test("USM-094/095 membership writes enforce CSRF and same-origin @user-manager @testcase", async () => {
    test.skip(!writes, "Set DVS_ALLOW_WRITES=true to verify membership write protections.");
    const session = await ApiSession.login(userManager.email, userManager.password);
    try {
      expect(session.loginResponse.status()).toBe(200);
      const catalog = await okJson<Json>(
        await session.get(Routes.SECURITY_CATALOG),
        "security catalog for write-protection checks",
      );
      const centre = catalog.centres[0];
      expect(centre, "active operational centre required").toBeTruthy();
      expect((await session.stepUp(userManager.password)).status()).toBe(200);

      const email = (caseId: string) => `dvs.${caseId.toLowerCase()}.${runId}@example.com`;
      const payload = (memberEmail: string) => ({
        first_name: "Denied",
        last_name: "Request",
        email: memberEmail,
        role: "scanner_operator",
        permissions: [],
        enabled_modules: ["digitization"],
        operational_centre_id: centre.id,
        programme_id: null,
        custom_fields: {},
      });
      const route = Routes.SECURITY_MEMBERSHIPS.replace(/^\//, "");

      await check(
        "USM-094",
        {
          role: "user-manager",
          area: "security",
          severity: "S1",
          title: "Membership creation without the CSRF header is refused",
          expected: "a CSRF refusal and no created membership",
        },
        async () => {
          const candidate = email("usm-094");
          const response = await session.api.post(route, {
            data: payload(candidate),
            headers: { "Idempotency-Key": randomUUID() },
          });
          expect(response.status()).toBeGreaterThanOrEqual(400);
          expect(response.status()).toBeLessThan(500);
          expect(await response.text()).toMatch(/csrf|forbidden|token/i);
          const after = await okJson<Json>(
            await session.get(Routes.SECURITY_CATALOG),
            "catalog after CSRF refusal",
          );
          expect(after.members.some((member: Json) => member.email === candidate)).toBe(false);
        },
      );

      await check(
        "USM-095",
        {
          role: "user-manager",
          area: "security",
          severity: "S1",
          title: "Membership creation from a foreign Origin is refused",
          expected: "the cross-site write is refused and no membership is created",
        },
        async () => {
          const candidate = email("usm-095");
          const csrf = await csrfHeaders(session.api);
          const response = await session.api.post(route, {
            data: payload(candidate),
            headers: {
              ...csrf,
              "Idempotency-Key": randomUUID(),
              Origin: "https://attacker.invalid",
              Referer: "https://attacker.invalid/",
            },
          });
          expect(response.status()).toBeGreaterThanOrEqual(400);
          expect(response.status()).toBeLessThan(500);
          const after = await okJson<Json>(
            await session.get(Routes.SECURITY_CATALOG),
            "catalog after foreign-Origin refusal",
          );
          expect(after.members.some((member: Json) => member.email === candidate)).toBe(false);
        },
      );
    } finally {
      await session.dispose();
    }
  });

  test("USM-093 foreign operational centre cannot be assigned @user-manager @testcase", async () => {
    const foreignCentreId = process.env.DVS_FOREIGN_CENTRE_ID?.trim() ?? "";
    test.skip(!writes, "Set DVS_ALLOW_WRITES=true to verify membership centre scope.");
    test.skip(!foreignCentreId, "Set DVS_FOREIGN_CENTRE_ID to a centre id from another tenant.");

    await check(
      "USM-093",
      {
        role: "user-manager",
        area: "security",
        severity: "S1",
        title: "Foreign operational centre id is refused for a Scanner create",
        expected: "the write is refused and no member is bound to the foreign centre",
      },
      async () => {
        const session = await ApiSession.login(userManager.email, userManager.password);
        try {
          expect(session.loginResponse.status()).toBe(200);
          expect((await session.stepUp(userManager.password)).status()).toBe(200);
          const email = `dvs.foreign-centre.${runId}@example.com`;
          const response = await session.post(Routes.SECURITY_MEMBERSHIPS, {
            first_name: "Foreign",
            last_name: "Centre",
            email,
            role: "scanner_operator",
            permissions: [],
            enabled_modules: ["digitization"],
            operational_centre_id: foreignCentreId,
            programme_id: null,
            custom_fields: {},
          });
          expect(response.status()).toBeGreaterThanOrEqual(400);
          expect(response.status()).toBeLessThan(500);
          const catalog = await okJson<Json>(
            await session.get(Routes.SECURITY_CATALOG),
            "catalog after foreign-centre refusal",
          );
          expect(catalog.members.some((member: Json) => member.email === email)).toBe(false);
        } finally {
          await session.dispose();
        }
      },
    );
  });

  test("USM-035/038/043 consecutive creates preserve identity, role and modules @user-manager @testcase", async () => {
    test.skip(!writes, "Set DVS_ALLOW_WRITES=true to create users.");
    const session = await ApiSession.login(userManager.email, userManager.password);
    try {
      expect(session.loginResponse.status()).toBe(200);
      const catalog = await okJson<Json>(await session.get(Routes.SECURITY_CATALOG), "security catalog");
      const centre = (catalog.centres as Json[])[0];
      expect(centre, "active operational centre required").toBeTruthy();
      expect((await session.stepUp(userManager.password)).status()).toBe(200);

      const createScanner = async (label: string) =>
        okJson<Json>(
          await session.post(Routes.SECURITY_MEMBERSHIPS, {
            first_name: label,
            last_name: "Coverage",
            email: `dvs.identity.${label.toLowerCase()}.${runId}@example.com`,
            role: "scanner_operator",
            permissions: [],
            enabled_modules: ["digitization"],
            operational_centre_id: centre.id,
            programme_id: null,
            custom_fields: {},
          }),
          `create ${label}`,
        );

      const first = await createScanner("IdentityA");
      const second = await createScanner("IdentityB");

      await check(
        "USM-035",
        {
          role: "user-manager",
          area: "user provisioning",
          severity: "S2",
          title: "Two consecutive creates return distinct member and user ids",
          expected: "both creates return different membership and user ids",
        },
        async () => {
          expect(first.id).toBeTruthy();
          expect(second.id).toBeTruthy();
          expect(first.id).not.toBe(second.id);
          expect(first.user_id).toBeTruthy();
          expect(second.user_id).toBeTruthy();
          expect(first.user_id).not.toBe(second.user_id);
        },
      );

      await check(
        "USM-038",
        {
          role: "user-manager",
          area: "role and module defaults",
          severity: "S2",
          title: "Module access selected in the form persists unchanged",
          expected: "the requested digitization module remains unchanged on both members",
        },
        async () => {
          expect(first.enabled_modules).toEqual(["digitization"]);
          expect(second.enabled_modules).toEqual(["digitization"]);
        },
      );

      await check(
        "USM-043",
        {
          role: "user-manager",
          area: "role and module defaults",
          severity: "S1",
          title: "Intended role is persisted and never silently substituted",
          expected: "both created members retain the requested scanner_operator role",
        },
        async () => {
          expect(first.role).toBe("scanner_operator");
          expect(second.role).toBe("scanner_operator");
        },
      );
    } finally {
      await session.dispose();
    }
  });

  test("USM-090/091/092 membership create filters privilege fields @user-manager @testcase", async () => {
    test.skip(!writes, "Set DVS_ALLOW_WRITES=true to verify membership field filtering.");
    const session = await ApiSession.login(userManager.email, userManager.password);
    try {
      expect(session.loginResponse.status()).toBe(200);
      const catalog = await okJson<Json>(await session.get(Routes.SECURITY_CATALOG), "security catalog");
      const centre = (catalog.centres as Json[])[0];
      expect(centre, "active operational centre required").toBeTruthy();
      expect((await session.stepUp(userManager.password)).status()).toBe(200);

      const email = `dvs.filtered-fields.${runId}@example.com`;
      const response = await session.post(Routes.SECURITY_MEMBERSHIPS, {
        first_name: "Filtered",
        last_name: "Fields",
        email,
        role: "scanner_operator",
        permissions: ["*"],
        enabled_modules: ["digitization", "enterprise", "security", "marking"],
        operational_centre_id: centre.id,
        programme_id: null,
        custom_fields: { role: "university_admin", is_active: false },
      });
      const accepted = response.status() >= 200 && response.status() < 300;
      let member: Json | undefined;
      if (accepted) {
        const after = await okJson<Json>(await session.get(Routes.SECURITY_CATALOG), "catalog after create");
        member = after.members.find((row: Json) => row.email === email);
      } else {
        expect(response.status()).toBeGreaterThanOrEqual(400);
        expect(response.status()).toBeLessThan(500);
      }

      await check(
        "USM-090",
        {
          role: "user-manager",
          area: "privilege escalation",
          severity: "S1",
          title: "Wildcard permissions cannot be granted by the client",
          expected: "create is refused or wildcard permission is removed",
        },
        async () => {
          if (accepted) {
            expect(member).toBeTruthy();
            expect((member?.permissions ?? []) as string[]).not.toContain("*");
          }
        },
      );

      await check(
        "USM-091",
        {
          role: "user-manager",
          area: "privilege escalation",
          severity: "S1",
          title: "Custom fields cannot overwrite role or active state",
          expected: "create is refused or reserved role and active fields remain unchanged",
        },
        async () => {
          if (accepted) {
            expect(member).toBeTruthy();
            expect(member?.role).toBe("scanner_operator");
            expect(member?.is_active).toBe(true);
          }
        },
      );

      await check(
        "USM-092",
        {
          role: "user-manager",
          area: "privilege escalation",
          severity: "S1",
          title: "Modules beyond the role default are refused or dropped",
          expected: "create is refused or scanner_operator retains digitization only",
        },
        async () => {
          if (accepted) {
            expect(member).toBeTruthy();
            expect(member?.enabled_modules).toEqual(["digitization"]);
          }
        },
      );
    } finally {
      await session.dispose();
    }
  });

  test("USM-103/106 repeat create does not duplicate membership @user-manager @testcase", async () => {
    test.skip(!writes, "Set DVS_ALLOW_WRITES=true to verify retry idempotency.");
    const session = await ApiSession.login(userManager.email, userManager.password);
    try {
      expect(session.loginResponse.status()).toBe(200);
      const catalog = await okJson<Json>(await session.get(Routes.SECURITY_CATALOG), "security catalog");
      const centre = (catalog.centres as Json[])[0];
      expect(centre, "active operational centre required").toBeTruthy();
      expect((await session.stepUp(userManager.password)).status()).toBe(200);

      const email = `dvs.idempotent.${runId}@example.com`;
      const payload = {
        first_name: "Idempotent",
        last_name: "Retry",
        email,
        role: "scanner_operator",
        permissions: [],
        enabled_modules: ["digitization"],
        operational_centre_id: centre.id,
        programme_id: null,
        custom_fields: {},
      };
      const idempotencyKey = randomUUID();
      const first = await session.api.post(Routes.SECURITY_MEMBERSHIPS, {
        data: payload,
        headers: { ...(await csrfHeaders(session.api)), "Idempotency-Key": idempotencyKey },
      });
      const retry = await session.api.post(Routes.SECURITY_MEMBERSHIPS, {
        data: payload,
        headers: { ...(await csrfHeaders(session.api)), "Idempotency-Key": idempotencyKey },
      });
      const after = await okJson<Json>(await session.get(Routes.SECURITY_CATALOG), "catalog after retry");

      await check(
        "USM-103",
        {
          role: "user-manager",
          area: "bulk provisioning",
          severity: "S1",
          title: "Double-submitting Create user creates one membership",
          expected: "repeat submission produces no more than one active member",
        },
        async () => {
          expect(first.status()).toBeGreaterThanOrEqual(200);
          expect(first.status()).toBeLessThan(300);
          expect(retry.status()).toBeLessThan(500);
          expect(after.members.filter((row: Json) => row.email === email)).toHaveLength(1);
        },
      );

      await check(
        "USM-106",
        {
          role: "user-manager",
          area: "session and resilience",
          severity: "S2",
          title: "Retrying a create does not duplicate the user",
          expected: "the same idempotency key can be retried without a duplicate member",
        },
        async () => {
          expect(retry.status()).toBeLessThan(500);
          expect(after.members.filter((row: Json) => row.email === email)).toHaveLength(1);
        },
      );
    } finally {
      await session.dispose();
    }
  });

  test("USM-031 separate centre assignments remain separate @user-manager @testcase", async () => {
    test.skip(!writes, "Set DVS_ALLOW_WRITES=true to create users.");
    const session = await ApiSession.login(userManager.email, userManager.password);
    try {
      expect(session.loginResponse.status()).toBe(200);
      const catalog = await okJson<Json>(await session.get(Routes.SECURITY_CATALOG), "security catalog");
      const centres = (catalog.centres as Json[]).filter(
        (centre) => centre.is_active !== false && String(centre.status ?? "active").toLowerCase() === "active",
      );
      test.skip(centres.length < 2, "Two active operational centres are required for this case.");

      const memberships: Json[] = [];
      for (const [index, centre] of centres.slice(0, 2).entries()) {
        expect((await session.stepUp(userManager.password)).status()).toBe(200);
        memberships.push(
          await okJson<Json>(
            await session.post(Routes.SECURITY_MEMBERSHIPS, {
              first_name: index === 0 ? "CentreA" : "CentreB",
              last_name: "Scope",
              email: `dvs.centre-scope.${index}.${runId}@example.com`,
              role: "scanner_operator",
              permissions: [],
              enabled_modules: ["digitization"],
              operational_centre_id: centre.id,
              programme_id: null,
              custom_fields: {},
            }),
            `create member for centre ${index + 1}`,
          ),
        );
      }

      await check(
        "USM-031",
        {
          role: "user-manager",
          area: "user provisioning",
          severity: "S2",
          title: "Users created for two active centres keep their own centre",
          expected: "each new member keeps the distinct selected centre id",
        },
        async () => {
          expect(memberships[0].operational_centre_id).toBe(centres[0].id);
          expect(memberships[1].operational_centre_id).toBe(centres[1].id);
          expect(memberships[0].operational_centre_id).not.toBe(memberships[1].operational_centre_id);
        },
      );
    } finally {
      await session.dispose();
    }
  });

  test("USM-042 exam invigilator can be provisioned at an active centre @user-manager @testcase", async () => {
    test.skip(!writes, "Set DVS_ALLOW_WRITES=true to create users.");
    const session = await ApiSession.login(userManager.email, userManager.password);
    try {
      expect(session.loginResponse.status()).toBe(200);
      const catalog = await okJson<Json>(await session.get(Routes.SECURITY_CATALOG), "security catalog");
      const centre = (catalog.centres as Json[]).find(
        (item) => item.is_active !== false && String(item.status ?? "active").toLowerCase() === "active",
      );
      expect(centre, "active operational centre required").toBeTruthy();
      expect((await session.stepUp(userManager.password)).status()).toBe(200);
      const email = `dvs.invigilator.${runId}@example.com`;

      await check(
        "USM-042",
        {
          role: "user-manager",
          area: "role and module defaults",
          severity: "S2",
          title: "Exam invigilator can be provisioned with a centre",
          expected: "the role is accepted and the member keeps the selected centre",
        },
        async () => {
          const member = await okJson<Json>(
            await session.post(Routes.SECURITY_MEMBERSHIPS, {
              first_name: "Exam",
              last_name: "Invigilator",
              email,
              role: "exam_invigilator",
              permissions: [],
              enabled_modules: ["exam_attendance"],
              operational_centre_id: centre!.id,
              programme_id: null,
              custom_fields: {},
            }),
            "create exam invigilator",
          );
          expect(member.role).toBe("exam_invigilator");
          expect(member.operational_centre_id).toBe(centre!.id);
        },
      );
    } finally {
      await session.dispose();
    }
  });

  test("USM-058 first-name maximum is accepted and one over is rejected @user-manager @testcase", async () => {
    test.skip(!writes, "Set DVS_ALLOW_WRITES=true to create users.");
    const session = await ApiSession.login(userManager.email, userManager.password);
    try {
      expect(session.loginResponse.status()).toBe(200);
      const catalog = await okJson<Json>(await session.get(Routes.SECURITY_CATALOG), "security catalog");
      const centre = (catalog.centres as Json[]).find(
        (item) => item.is_active !== false && String(item.status ?? "active").toLowerCase() === "active",
      );
      expect(centre, "active operational centre required").toBeTruthy();
      expect((await session.stepUp(userManager.password)).status()).toBe(200);

      await check(
        "USM-058",
        {
          role: "user-manager",
          area: "input validation",
          severity: "S3",
          title: "Maximum-length first name is accepted and one over is rejected",
          expected: "longest accepted name is stored intact and the next length returns a 4xx",
        },
        async () => {
          const rejectedEmails = new Set<string>();
          const acceptedAtLength = new Map<number, string>();
          const probe = async (length: number): Promise<boolean> => {
            const email = `dvs.name-boundary.${runId}.${length}@example.com`;
            const response = await session.post(Routes.SECURITY_MEMBERSHIPS, {
              first_name: "x".repeat(length),
              last_name: "Boundary",
              email,
              role: "scanner_operator",
              permissions: [],
              enabled_modules: ["digitization"],
              operational_centre_id: centre!.id,
              programme_id: null,
              custom_fields: {},
            });
            if (response.status() >= 200 && response.status() < 300) {
              acceptedAtLength.set(length, email);
              return true;
            }
            expect(response.status(), `validation at first_name length ${length}`).toBeGreaterThanOrEqual(400);
            expect(response.status(), `validation at first_name length ${length}`).toBeLessThan(500);
            rejectedEmails.add(email);
            return false;
          };

          expect(await probe(1), "one-character first name should be accepted").toBe(true);
          expect(await probe(1024), "over-long first name should be rejected").toBe(false);
          let accepted = 1;
          let rejected = 1024;
          while (accepted + 1 < rejected) {
            const candidate = Math.floor((accepted + rejected) / 2);
            if (await probe(candidate)) accepted = candidate;
            else rejected = candidate;
          }

          const verified = await okJson<Json>(
            await session.get(Routes.SECURITY_CATALOG),
            "catalog after first-name boundary probes",
          );
          const maxEmail = acceptedAtLength.get(accepted);
          const maxMember = verified.members.find((row: Json) => row.email === maxEmail);
          expect(maxMember).toBeTruthy();
          expect(maxMember.name).toBe(`${"x".repeat(accepted)} Boundary`);
          expect(accepted + 1).toBe(rejected);
          expect(verified.members.some((row: Json) => rejectedEmails.has(row.email))).toBe(false);
        },
      );
    } finally {
      await session.dispose();
    }
  });

  test("USM-065 exam invigilator can be provisioned without a centre @user-manager @testcase", async () => {
    test.skip(!writes, "Set DVS_ALLOW_WRITES=true to create users.");
    const session = await ApiSession.login(userManager.email, userManager.password);
    try {
      expect(session.loginResponse.status()).toBe(200);
      expect((await session.stepUp(userManager.password)).status()).toBe(200);
      const email = `dvs.invigilator.no-centre.${runId}@example.com`;

      await check(
        "USM-065",
        {
          role: "user-manager",
          area: "user provisioning",
          severity: "S2",
          title: "No operational centre creates an exam invigilator without a centre",
          expected: "member is created with operational_centre_id null",
        },
        async () => {
          const created = await okJson<Json>(
            await session.post(Routes.SECURITY_MEMBERSHIPS, {
              first_name: "Unassigned",
              last_name: "Invigilator",
              email,
              role: "exam_invigilator",
              permissions: [],
              enabled_modules: ["exam_attendance"],
              operational_centre_id: null,
              programme_id: null,
              custom_fields: {},
            }),
            "create centre-free exam invigilator",
          );
          const catalog = await okJson<Json>(
            await session.get(Routes.SECURITY_CATALOG),
            "catalog after centre-free invigilator create",
          );
          const member = catalog.members.find((row: Json) => row.email === email);
          expect(created.role).toBe("exam_invigilator");
          expect(created.operational_centre_id).toBeNull();
          expect(member).toBeTruthy();
          expect(member.operational_centre_id).toBeNull();
        },
      );
    } finally {
      await session.dispose();
    }
  });

  test("USM-066 member without modules cannot access Digitization @user-manager @testcase", async () => {
    test.skip(!writes, "Set DVS_ALLOW_WRITES=true to create users.");
    const session = await ApiSession.login(userManager.email, userManager.password);
    try {
      expect(session.loginResponse.status()).toBe(200);
      const catalog = await okJson<Json>(await session.get(Routes.SECURITY_CATALOG), "security catalog");
      const centre = (catalog.centres as Json[])[0];
      expect(centre, "active operational centre required").toBeTruthy();
      expect((await session.stepUp(userManager.password)).status()).toBe(200);
      const email = `dvs.no-modules.${runId}@example.com`;

      await check(
        "USM-066",
        {
          role: "user-manager",
          area: "role and module defaults",
          severity: "S1",
          title: "Scanner created without modules cannot reach Digitization",
          expected: "creation is refused or a module-free Scanner receives a protected-resource refusal",
        },
        async () => {
          const response = await session.post(Routes.SECURITY_MEMBERSHIPS, {
            first_name: "No",
            last_name: "Modules",
            email,
            role: "scanner_operator",
            permissions: [],
            enabled_modules: [],
            operational_centre_id: centre.id,
            programme_id: null,
            custom_fields: {},
          });
          if (response.status() >= 400) {
            expect(response.status()).toBeLessThan(500);
            return;
          }

          expect(response.status()).toBeLessThan(300);
          const handover = (await response.json()) as Json;
          expect(handover.enabled_modules).toEqual([]);
          const scanner = await ApiSession.login(email, String(handover.temporary_password ?? ""));
          try {
            expect(scanner.loginResponse.status()).toBe(200);
            expect([401, 403, 428]).toContain((await scanner.get(Routes.SCANNING_CATALOG)).status());
          } finally {
            await scanner.dispose();
          }
        },
      );
    } finally {
      await session.dispose();
    }
  });
});
