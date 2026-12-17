// Jenkinsfile
// Declarative Jenkins pipeline for Windows build agents
//
// Why every test was SKIPPED
// --------------------------
// `.env` is gitignored, so Jenkins checks out a repository with no environment
// configuration. The old browser stage then copied the blank `.env.example` into
// `.env`, and every spec starts with a guard like:
//
//   test.skip(!process.env.WEB_APP_URL, "Set WEB_APP_URL ...")
//   test.skip(process.env.DVS_ALLOW_WRITES !== "true", "...")
//
// With those values absent each test skips itself, Playwright exits 0, and the
// build looks green while nothing ran.
//
// Two kinds of configuration
// --------------------------
// Platform values are fixed and safe to store in a credential:
//   PLATFORM_URL, PLATFORM_ADMIN_EMAIL, PLATFORM_ADMIN_PASSWORD,
//   PLATFORM_BASE_DOMAIN, DVS_ROLE_NEW_PASSWORD, DVS_ENV=staging,
//   DVS_ALLOW_WRITES=true
//
// Tenant values belong to one university and change on every run:
//   WEB_APP_URL, DVS_ADMIN_EMAIL/PASSWORD, DVS_CHAIRMAN_*, DVS_CHIEF_*,
//   DVS_EVALUATOR_*, DVS_SCANNER_*, DVS_USER_MANAGER_*
// Provisioning writes them, so they must never be pinned in a credential.
//
// The pipeline therefore seeds `.env` from the platform credential only, blanks
// any stale tenant values, provisions a brand-new university, then runs the
// selected suite. Role logins come from the API role workflow, which is the run
// that creates the five role accounts and writes their logins into `.env`.
//
// Stages:
//   1. Checkout
//   2. Install Dependencies (npm ci)
//   3. Install Playwright Browser
//   4. Seed .env (platform credential) + blank stale tenant values + preflight
//   5. Provision a new university (only when the suite needs tenant values)
//   6. Run Playwright Tests
//   Post: archive + publish reports, verify cases executed, optional email

pipeline {
  agent any
  options { timestamps() }
  parameters {
    choice(
      name: 'TEST_SUITE',
      choices: [
        'test:master',
        'test:smoke',
        'test:sanity',
        'test:regression',
        'test:api',
        'test:db',
        'test:web',
        'test:datadriven',
        'test:smoke-workflow',
        'test:evidence',
        'testcases',
        'test:platform',
        'test:workflow-full'
      ],
      description: 'test:master = broad unattended CI run. test:evidence = one demo testcase that records screenshot + video evidence. test:workflow-full = one university through to the Admin result; requires a headed browser and a human camera/face check.'
    )
    choice(
      name: 'BROWSER',
      choices: ['chromium', 'firefox', 'webkit'],
      description: 'Browser to install. Only `chromium` has a project in playwright.config.ts.'
    )
    choice(
      name: 'MODE',
      choices: ['headless', 'headed'],
      description: 'Headless is required when the agent has no interactive desktop'
    )
    booleanParam(
      name: 'PROVISION_UNIVERSITY',
      defaultValue: true,
      description: 'Create a brand-new university before the run. Needed by every tenant suite.'
    )
    booleanParam(
      name: 'REUSE_UNIVERSITY',
      defaultValue: false,
      description: 'Use the university already in .env instead of creating a new one. Skips blanking and provisioning.'
    )
    string(
      name: 'WORKFLOW_SHAPE',
      defaultValue: 'single',
      description: 'Shape for test:workflow-full. "single" = 1 programme, 1 regulation, 1 academic year, 1 course, 1 subject, 1 paper, 1 script. "plan" = use testdata/scale-plan.json.'
    )
    booleanParam(
      name: 'PROVISION_ROLES',
      defaultValue: true,
      description: 'Also run the API role workflow, so the five role logins exist.'
    )
    string(
      name: 'ENV_CREDENTIAL_ID',
      defaultValue: 'dvs-platform-env',
      description: 'Secret file credential holding the PLATFORM section of .env only'
    )
    string(
      name: 'NOTIFY_TO',
      defaultValue: 'vinayjenkins1@gmail.com',
      description: 'Primary email recipient for the build summary (blank = only the team lead)'
    )
    string(
      name: 'TEAM_LEAD_TO',
      defaultValue: 'bharath899090@gmail.com',
      description: 'Team lead recipient. Always notified alongside NOTIFY_TO (blank disables email)'
    )
    booleanParam(
      name: 'RUN_AI_TRIAGE',
      defaultValue: false,
      description: 'Attach an AI reading to every recorded defect (needs DVS_AI_API_KEY)'
    )
    booleanParam(
      name: 'RUN_PERF',
      defaultValue: false,
      description: 'Run the performance baseline (PSL-001) after the suite'
    )
    booleanParam(
      name: 'MAIL_DEFECTS',
      defaultValue: true,
      description: 'Email the defects found in this run, with their AI suggestions'
    )
  }
  environment {
    CI = '1'
    NODE_ENV = 'test'
    PW_TEST_HTML_REPORT_OPEN = 'never'
  }
  stages {
    stage('🔄 Checkout') {
      steps {
        checkout scm
      }
    }

    stage('📦 Install Dependencies') {
      steps {
        powershell 'npm ci'
      }
    }

    stage('🤖 Install Playwright Browser') {
      steps {
        // `--with-deps` installs OS libraries on Linux and is not wanted on a
        // Windows agent, so only the selected browser is installed.
        powershell "npx playwright install ${params.BROWSER}"
      }
    }

    stage('🔐 Seed .env') {
      steps {
        script {
          // When an existing university is reused, the tenant values live only in
          // the workspace `.env`. Overwriting it from the platform credential would
          // erase WEB_APP_URL and every role login, so the file is kept as it is.
          if (params.REUSE_UNIVERSITY) {
            def hasEnv = powershell(returnStatus: true, script: 'if (Test-Path .env) { exit 0 } else { exit 1 }') == 0
            if (!hasEnv) {
              error """
REUSE_UNIVERSITY is set, but no .env exists in '${env.WORKSPACE}'.

That file is where the existing university is recorded. Either:
  1. Uncheck REUSE_UNIVERSITY so this build provisions a new university, or
  2. Put the .env of the university you want to test into the workspace.
"""
            }
            echo 'REUSE_UNIVERSITY is set, so the existing workspace .env is kept as it is.'
          } else {
            try {
              withCredentials([file(credentialsId: params.ENV_CREDENTIAL_ID, variable: 'DVS_ENV_FILE_SOURCE')]) {
                powershell 'Copy-Item -LiteralPath $env:DVS_ENV_FILE_SOURCE -Destination .env -Force'
                echo "Loaded the platform section of .env from credential '${params.ENV_CREDENTIAL_ID}'"
              }
            } catch (err) {
              echo "Credential '${params.ENV_CREDENTIAL_ID}' is unavailable: ${err.message}"
              def hasEnv = powershell(returnStatus: true, script: 'if (Test-Path .env) { exit 0 } else { exit 1 }') == 0
              if (!hasEnv) {
                error """
.env is missing and credential '${params.ENV_CREDENTIAL_ID}' could not be read.

Every spec in this suite skips itself when the environment is absent, which is
why this build reported success with zero tests executed.

Fix one of these, then rebuild:
  1. Jenkins > Manage Jenkins > Credentials > add a Secret file holding the
     PLATFORM values only (see the header of this Jenkinsfile), and point
     ENV_CREDENTIAL_ID at it.
  2. Or place a filled .env in '${env.WORKSPACE}' on the agent.
"""
              }
            }
          }

          // A previous run left another university's URL and logins behind. They
          // must be blanked, or this run would test that university instead of
          // the one about to be provisioned. Skipped when the build is told to
          // reuse the university already recorded in .env.
          if (params.REUSE_UNIVERSITY) {
            echo 'REUSE_UNIVERSITY is set, so the existing tenant in .env is kept.'
          } else {
            powershell 'node scripts/ci-blank-tenant.mjs'
          }

          // The CI credential normally carries DVS_ENV, but an older credential
          // may not. Preflight requires it, so add the harmless default instead
          // of failing every build with a missing-key error.
          powershell 'if (-not (Select-String -Path .env -Pattern "^DVS_ENV=.+" -Quiet)) { Add-Content -Path .env -Value "`nDVS_ENV=staging" }'

          // Keep the non-secret platform endpoints in sync with the current host.
          // This overrides stale URL fields carried by an older Jenkins credential;
          // the credential still supplies the admin email, password and role password.
          powershell 'node scripts/ci-apply-platform.mjs'
        }
        // Fails now, before any test starts, if the required values are missing.
        // `test:db` reads the database only, so it needs no platform or tenant keys.
        // When an existing university is reused, its tenant values must already be
        // present, because no provisioning stage will write them.
        script {
          if (params.TEST_SUITE == 'test:db') {
            powershell "node scripts/ci-preflight.mjs ${params.TEST_SUITE} --require=db"
          } else if (params.REUSE_UNIVERSITY) {
            powershell "node scripts/ci-preflight.mjs ${params.TEST_SUITE} --require=tenant"
          } else {
            powershell "node scripts/ci-preflight.mjs ${params.TEST_SUITE} --require=platform"
          }
        }
      }
    }

    stage('🏫 Provision University') {
      when {
        expression {
          // `test:platform` and `test:workflow-full` provision by themselves, and
          // `test:db` needs no tenant.
          // `REUSE_UNIVERSITY` runs against the tenant already in .env.
          return !params.REUSE_UNIVERSITY &&
            params.PROVISION_UNIVERSITY &&
            !(params.TEST_SUITE in ['test:platform', 'test:db', 'test:workflow-full'])
        }
      }
      options { timeout(time: 90, unit: 'MINUTES') }
      steps {
        script {
          // Creates a university, completes the Admin first login and writes
          // WEB_APP_URL + the Admin credentials into .env.
          powershell 'npm run test:platform -- --bootstrap-only'

          if (params.PROVISION_ROLES && !(params.TEST_SUITE in ['test:api', 'test:smoke', 'test:smoke-workflow', 'test:evidence'])) {
            // The five role accounts are created by the API role workflow, which
            // writes their logins back into .env. Without this the role specs
            // skip themselves. Run only the workflow-api project here: the full
            // `test:api` command also selects the 500+ pending testcases-api
            // cases, and one failure there would abort provisioning before the
            // selected suite even starts.
            powershell 'npx playwright test --project=workflow-api --workers=1'
          }
        }
      }
      post {
        always {
          script {
            // A skipped stage still runs its `post`, so only validate when this
            // stage actually provisioned something.
            def ran = !params.REUSE_UNIVERSITY &&
              params.PROVISION_UNIVERSITY &&
              !(params.TEST_SUITE in ['test:platform', 'test:db', 'test:workflow-full'])
            if (ran) {
              // Fails loudly when provisioning wrote nothing, so the suite cannot
              // silently fall back to all-skipped.
              powershell "node scripts/ci-preflight.mjs ${params.TEST_SUITE} --require=tenant"
            }
          }
        }
      }
    }

    stage('▶️ Run Playwright Tests') {
      options { timeout(time: 180, unit: 'MINUTES') }
      steps {
        script {
          def headless = params.MODE == 'headless'
          def headedFlag = headless ? '' : '--headed'
          def suite = params.TEST_SUITE

          // playwright.config.ts defines named projects, so `--browser` is
          // rejected at startup. Tags also span several projects: `@sanity` and
          // `@regression` live in the api/db/first-login projects, while
          // `@master` additionally covers workflow-api. The major role test-case
          // suites live in `testcases` and `testcases-api`, so those projects
          // join the regression run as well. Selecting one project would
          // resolve to zero tests, so every project needed for the suite is listed.
          def uiProjects = '--project=chromium --project=workflow-api --project=api --project=db --project=first-login --project=testcases --project=testcases-api'
          // The grep tags are quoted because a bare `@master` in PowerShell is
          // parsed as a splat variable, not a literal argument.
          def uiSuites = [
            'test:web'       : '--project=chromium',
            // Fast smoke has its own project. The `@smoke` tag also sits on
            // workflow-api, first-login and the DB workflow, so listing every
            // project here made smoke take minutes instead of seconds.
            'test:smoke'     : '--project=smoke --grep "@smoke"',
            // Fast smoke plus the one-university role workflow. Kept apart from
            // `test:smoke` so the presentation run includes the workflow while a
            // plain smoke check stays quick.
            'test:smoke-workflow': '--project=smoke --project=workflow-api --grep "@smoke"',
            'test:master'    : "${uiProjects} --grep \"@master\"",
            'test:sanity'    : "${uiProjects} --grep \"@sanity\"",
            'test:regression': "${uiProjects} --grep \"@regression\"",
            'test:datadriven': '--project=chromium --grep "@datadriven"'
          ]

          // These scripts select their own projects; adding `--project` here
          // would pull the web specs in as well.
          def scriptSuites = [
            'test:api'     : 'npm run test:api',
            'test:db'      : 'npm run test:db',
            // One demo testcase that records a defect with screenshot, video,
            // DOM and trace evidence under test-results/evidence/SMK-004.
            'test:evidence': 'npm run test:evidence',
            // Complete one-university flow: provision the university, then run
            // the live workflow through to the Admin result.
            'test:platform': 'npm run test:platform',
            // One university, created through to the Admin result. `--reuse` keeps
            // the university already in `.env` when REUSE_UNIVERSITY is set, so a
            // presentation run does not create a new tenant each time.
            'test:workflow-full': 'npm run test:workflow-full' + (params.REUSE_UNIVERSITY ? ' -- --reuse' : ''),
            'testcases'    : 'npm run testcases -- --no-open'
          ]

          if (!uiSuites.containsKey(suite) && !scriptSuites.containsKey(suite)) {
            error "Unknown suite '${suite}'. Update the suite map in the Jenkinsfile."
          }

          // The config builds every project from devices["Desktop Chrome"], so
          // selecting another browser would change nothing but install time.
          if (params.BROWSER != 'chromium') {
            echo "NOTE: playwright.config.ts defines Chromium-based projects only. " +
                 "Installing '${params.BROWSER}' but the run still uses Chromium."
          }

          // `platform`, `workflow-full` and `testcases` open a headed browser
          // (headless:false in playwright.config.ts), so they need an interactive
          // desktop even when MODE is headless. The workflow's Evaluator face gate
          // is human-in-the-loop: without a desktop the run stalls at the camera.
          if (suite in ['test:platform', 'test:workflow-full', 'testcases'] && headless) {
            echo "NOTE: '${suite}' opens a headed browser (headless:false in playwright.config.ts). " +
                 "Run it on an agent with a desktop session."
          }

          def command = uiSuites.containsKey(suite)
            ? "npx playwright test ${uiSuites[suite]} ${headedFlag}".trim()
            : scriptSuites[suite]

          echo "Suite: ${suite}"
          echo "Command: ${command}"

          // The workflow's shape. "single" pins exactly one of each so a build
          // demonstrates the whole chain with one programme, one regulation, one
          // academic year, one course, one subject and one paper. "plan" leaves it
          // to testdata/scale-plan.json (what `npm run scale` last planned).
          def shapeEnv = params.WORKFLOW_SHAPE == 'plan'
            ? []
            : [
                'DVS_PLAN_PROGRAMMES=1',
                'DVS_PLAN_ACADEMIC_YEARS=1',
                'DVS_PLAN_EXAM_SESSIONS=1',
                'DVS_PLAN_COURSES=1',
                'DVS_PLAN_SUBJECTS=1',
                'DVS_PLAN_CHAIRMEN=1',
                'DVS_PLAN_CHIEFS=1',
                'DVS_PLAN_EVALUATORS_PER_CHIEF=1',
                'DVS_PLAN_SCRIPTS_PER_PAPER=1'
              ]

          withEnv([
            "PLAYWRIGHT_HEADLESS=${headless}",
            'FACE_ENROLLMENT_TIMEOUT_MS=600000',
            // AI triage writes one advisory line into each recorded defect.
            // Off unless the checkbox is set and a key is supplied.
            "DVS_AI_TRIAGE=${params.RUN_AI_TRIAGE ? 'true' : 'false'}",
            "DVS_AI_API_KEY=${env.DVS_AI_API_KEY ?: ''}",
            "DVS_AI_MODEL=${env.DVS_AI_MODEL ?: 'gpt-4o-mini'}",
            "DVS_AI_BASE_URL=${env.DVS_AI_BASE_URL ?: 'https://api.openai.com/v1'}"
          ] + shapeEnv) {
            powershell command
          }
        }
      }
    }

    stage('⏱️ Performance Baseline') {
      when {
        expression { return params.RUN_PERF }
      }
      options { timeout(time: 20, unit: 'MINUTES') }
      steps {
        script {
          // Read-only load driver: no writes, so it is safe on any provisioned
          // tenant. Reports p50/p95/p99 against the CSV budgets.
          def status = powershell(
            returnStatus: true,
            script: 'node scripts/perf-run.mjs --scenario=baseline --duration=10'
          )
          if (status != 0) {
            // A budget breach is a finding, not a broken build; the archived
            // performance.md carries the verdict.
            echo "Performance baseline exceeded budget (exit ${status}). See docs/reports/performance.md."
            currentBuild.result = currentBuild.result ?: 'UNSTABLE'
          }
        }
      }
    }
  }
  post {
    always {
      // One sign-off page linking every report, built before publishing so the
      // links point at this run's own files. A reviewer then needs one tab, not
      // five, and it never links a report that was not produced.
      script {
        def indexStatus = powershell(returnStatus: true, script: 'node scripts/report-index.mjs')
        if (indexStatus != 0) echo "Report index exited ${indexStatus}; reports are still published individually."
      }
      // Four result formats, so the run is readable whichever way it is consumed:
      //   allure-results -> Allure report (trend, suites, attachments)
      //   reports/results.xml -> JUnit (build gate, test trend)
      //   reports/index.html -> Playwright HTML (failure detail, traces)
      //   docs/reports/test-results.json / .html -> machine + custom readable
      archiveArtifacts artifacts: 'reports/**,custom-report/**,allure-results/**,docs/reports/**,test-results/**', allowEmptyArchive: true
      junit testResults: 'reports/**/results.xml', allowEmptyResults: true
      allure includeProperties: false, results: [[path: 'allure-results']]
      publishHTML([
        allowMissing: true,
        alwaysLinkToLastBuild: true,
        keepAll: true,
        reportDir: 'docs/reports',
        reportFiles: 'index.html',
        reportName: 'Test Report (sign-off)'
      ])
      publishHTML([
        allowMissing: true,
        alwaysLinkToLastBuild: true,
        keepAll: true,
        reportDir: 'reports',
        reportFiles: 'index.html',
        reportName: 'Playwright HTML Report'
      ])
      // The JSON sidecar is written next to the case-result HTML. It is published
      // so the build page links it directly, and archived so a later job can read
      // counts without parsing HTML.
      publishHTML([
        allowMissing: true,
        alwaysLinkToLastBuild: true,
        keepAll: true,
        reportDir: 'docs/reports',
        reportFiles: 'test-results.json',
        reportName: 'Playwright JSON Results'
      ])
      publishHTML([
        allowMissing: true,
        alwaysLinkToLastBuild: true,
        keepAll: true,
        reportDir: 'custom-report',
        reportFiles: 'index.html',
        reportName: 'Custom Test Report'
      ])
      // The milestone checklist: one green tick per business step, from the
      // university being created through to the Admin receiving the report.
      // Written by the workflow spec, so it only exists after that suite runs.
      publishHTML([
        allowMissing: true,
        alwaysLinkToLastBuild: true,
        keepAll: true,
        reportDir: 'docs/reports',
        reportFiles: 'workflow-summary.html',
        reportName: 'Workflow Milestones'
      ])
      publishHTML([
        allowMissing: true,
        alwaysLinkToLastBuild: true,
        keepAll: true,
        reportDir: 'docs/reports',
        reportFiles: 'performance.md',
        reportName: 'Performance Baseline'
      ])
      publishHTML([
        allowMissing: true,
        alwaysLinkToLastBuild: true,
        keepAll: true,
        reportDir: 'docs/reports',
        reportFiles: 'ai-triage.md',
        reportName: 'AI Failure Triage'
      ])
      publishHTML([
        allowMissing: true,
        alwaysLinkToLastBuild: true,
        keepAll: true,
        reportDir: 'docs/reports',
        reportFiles: 'defect-mail.html',
        reportName: 'Defects Emailed'
      ])
      // Fails the build when every case skipped itself, which is what happened
      // before .env was supplied. Runs last so reports publish first.
      script {
        // The per-role `testcases` runner writes reports/testcases/<role>/results.xml
        // instead of one combined file, so the whole tree is inspected there.
        def junitPath = params.TEST_SUITE == 'testcases' ? 'reports/testcases' : 'reports/results.xml'
        try {
          powershell "node scripts/ci-assert-ran.mjs ${junitPath}"
        } catch (err) {
          currentBuild.result = 'FAILURE'
          echo "Test-execution check failed: ${err.message}"
        }
      }

      // The summary is emailed on failure as well as success. A regression run
      // that breaks is exactly when the team needs the mail, so this cannot live
      // in the `success` block.
      // The defect mail goes out before the summary: the individual defects with
      // their AI suggestions are what the tester acts on, and they must still be
      // sent when the build failed.
      script {
        // Review and mail the findings in that order: a defect is verified
        // against its own evidence BEFORE it is called a bug, so the mail never
        // lists a blocked network or a test mistake as a product defect.
        def reviewStatus = powershell(returnStatus: true, script: 'node scripts/review-defects.mjs')
        if (reviewStatus != 0) {
          echo "Defect review exited ${reviewStatus}; see docs/reports/defect-review.md"
        }

        if (params.MAIL_DEFECTS) {
          // The recipient is fixed in scripts/mail-bug-report.mjs
          // (keligevinayak869@gmail.com) and can be overridden with --to=.
          // No SMTP host means a dry run that writes
          // docs/reports/bug-report-mail.html, so a mail failure never fails
          // the build.
          def mailStatus = powershell(returnStatus: true, script: 'node scripts/mail-bug-report.mjs')
          if (mailStatus != 0) {
            echo "Bug report mail exited ${mailStatus}; see docs/reports/bug-report-mail.html"
          }
        }

        if (params.MAIL_DEFECTS) {
          def recipients = [params.NOTIFY_TO, params.TEAM_LEAD_TO]
            .findAll { it?.trim() }
            .collect { it.trim() }
            .unique()
            .join(',')
          if (recipients) {
            withEnv(["NOTIFY_TO=${recipients}", "DVS_MAIL_FROM=${env.DVS_MAIL_FROM ?: 'dvs-automation@example.invalid'}"]) {
              def status = powershell(returnStatus: true, script: 'node scripts/notify-bugs.mjs')
              if (status != 0) {
                echo "Defect mail exited ${status}; see docs/reports/defect-mail.html"
              }
            }
          }
        }
      }

      script {
        // Both the primary recipient and the team lead get the summary. Blanks
        // are dropped and duplicates collapsed, so NOTIFY_TO can repeat the lead.
        def recipients = [params.NOTIFY_TO, params.TEAM_LEAD_TO]
          .findAll { it?.trim() }
          .collect { it.trim() }
          .unique()
          .join(',')

        if (!recipients) {
          echo 'NOTIFY_TO and TEAM_LEAD_TO are both blank, so no email is sent.'
          return
        }

        // Real counts from the JUnit file, so the mail states what was verified
        // instead of only "SUCCESS".
        def passed = 0
        def failed = 0
        def skipped = 0
        def total = 0
        try {
          def status = powershell(
            returnStatus: true,
            script: 'node scripts/ci-count-results.mjs reports/results.xml'
          )
          def counts = readFile('ci-counts.env').readLines()
          counts.each { line ->
            def pair = line.split('=')
            if (pair.size() == 2) {
              if (pair[0] == 'TOTAL') total = pair[1].toInteger()
              if (pair[0] == 'PASSED') passed = pair[1].toInteger()
              if (pair[0] == 'FAILED') failed = pair[1].toInteger()
              if (pair[0] == 'SKIPPED') skipped = pair[1].toInteger()
            }
          }
        } catch (err) {
          echo "Could not read result counts: ${err.message}"
        }

        def colour = failed > 0 ? '#b91c1c' : '#15803d'
        def verdict = failed > 0 ? 'FAILURES PRESENT' : 'ALL PASSED'

        echo "Emailing the build summary to: ${recipients} (${passed} passed, ${failed} failed, ${skipped} skipped)"
        // Uses the `mail` step (E-mail Notification plugin), not `emailext`.
        // The Extended E-mail Notification config kept reverting to SSL on the
        // STARTTLS port, so mail failed silently; the plain mailer is configured
        // correctly and its test e-mail delivers.
        try {
          mail(
            to: recipients,
            from: 'vinayjenkins1@gmail.com',
            replyTo: recipients,
            subject: "Jenkins: ${env.JOB_NAME} #${env.BUILD_NUMBER} - ${currentBuild.currentResult} - ${passed} passed / ${failed} failed",
            mimeType: 'text/html',
            body: """
                <h2>Playwright Test Execution Report</h2>
                <p><b>Verdict:</b> <span style="color:${colour};font-weight:700">${verdict}</span></p>
                <table cellpadding="6" cellspacing="0" style="border-collapse:collapse;border:1px solid #dde3ea">
                  <tr><td><b>Job</b></td><td>${env.JOB_NAME}</td></tr>
                  <tr><td><b>Build</b></td><td>#${env.BUILD_NUMBER}</td></tr>
                  <tr><td><b>Status</b></td><td>${currentBuild.currentResult}</td></tr>
                  <tr><td><b>Test Suite</b></td><td>${params.TEST_SUITE}</td></tr>
                  <tr><td><b>Browser</b></td><td>${params.BROWSER}</td></tr>
                  <tr><td><b>Total cases</b></td><td>${total}</td></tr>
                  <tr><td><b>Passed</b></td><td style="color:#15803d;font-weight:700">${passed}</td></tr>
                  <tr><td><b>Failed</b></td><td style="color:${failed > 0 ? '#b91c1c' : '#5d6b7a'};font-weight:700">${failed}</td></tr>
                  <tr><td><b>Skipped</b></td><td>${skipped}</td></tr>
                </table>
                <p style="margin-top:18px">
                  <a href="${env.BUILD_URL}">Open Jenkins Build</a> |
                  <a href="${env.BUILD_URL}Playwright_20HTML_20Report">Playwright HTML Report</a> |
                  <a href="${env.BUILD_URL}Custom_20Test_20Report">Custom Report</a> |
                  <a href="${env.BUILD_URL}Workflow_20Milestones">Workflow Milestones</a>
                </p>
            """
          )
        } catch (err) {
          echo "Build summary email failed (not failing the build): ${err.message}"
        }
      }
    }
  }
}
