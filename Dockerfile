# Base image pinned to the same Playwright version as package-lock.json.
# The bundled browsers must match @playwright/test, otherwise Chromium cannot launch.
FROM mcr.microsoft.com/playwright:v1.64.1-noble

# Set working directory
WORKDIR /app

# Copy dependency manifests first (leverages Docker layer caching)
COPY package*.json ./

# Install project dependencies (clean install — respects package-lock.json)
RUN npm ci

# Copy the rest of the project source
COPY . .

# Create output directories for reports and test artifacts
RUN mkdir -p /app/reports /app/custom-report /app/allure-results /app/allure-report \
    /app/test-results /app/docs/reports

# Enable CI mode — Playwright config uses this to adjust retries, workers, headless
ENV CI=true

# AI assistance is off unless a key is supplied at run time. Declared here so the
# scripts read a defined value instead of failing on an unset variable.
ENV DVS_AI_TRIAGE=false
ENV DVS_AI_MODEL=gpt-4o-mini
ENV DVS_AI_BASE_URL=https://api.openai.com/v1

# Point to the Playwright browsers bundled in the base image
ENV PLAYWRIGHT_BROWSERS_PATH=/ms-playwright

# Make the entrypoint script executable
RUN chmod +x /app/docker-entrypoint.sh

# Invoke via bash so the bind-mounted copy does not depend on the host exec bit
ENTRYPOINT ["/bin/bash", "/app/docker-entrypoint.sh"]

# Default: run all tests
CMD ["all"]
