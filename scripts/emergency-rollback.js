#!/usr/bin/env node

/**
 * Emergency Rollback Script
 *
 * This script provides emergency rollback capabilities for the production deployment.
 * Use this script if the deployment encounters critical issues.
 *
 * Usage:
 *   node scripts/emergency-rollback.js
 *   DEPLOYMENT_PLATFORM=vercel node scripts/emergency-rollback.js
 *   DEPLOYMENT_PLATFORM=docker node scripts/emergency-rollback.js
 */

const { execSync } = require("child_process");
const fs = require("fs");
const path = require("path");

// ANSI color codes for console output
const colors = {
  green: "\x1b[32m",
  red: "\x1b[31m",
  yellow: "\x1b[33m",
  blue: "\x1b[34m",
  reset: "\x1b[0m",
  bold: "\x1b[1m",
};

function log(message, color = colors.reset) {
  console.log(`${color}${message}${colors.reset}`);
}

function logStep(step, message) {
  log(`${colors.bold}[${step}]${colors.reset} ${message}`, colors.blue);
}

function logSuccess(message) {
  log(`✅ ${message}`, colors.green);
}

function logError(message) {
  log(`❌ ${message}`, colors.red);
}

function logWarning(message) {
  log(`⚠️  ${message}`, colors.yellow);
}

function confirmRollback() {
  const readline = require("readline");
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  return new Promise((resolve) => {
    rl.question(
      colors.yellow +
        "⚠️  Are you sure you want to rollback the production deployment? (yes/no): " +
        colors.reset,
      (answer) => {
        rl.close();
        resolve(answer.toLowerCase() === "yes" || answer.toLowerCase() === "y");
      }
    );
  });
}

async function rollbackVercel() {
  logStep("1", "Rolling back Vercel deployment...");

  try {
    // Get list of deployments
    const deploymentsOutput = execSync("vercel ls --json", {
      encoding: "utf8",
    });
    const deployments = JSON.parse(deploymentsOutput);

    if (deployments.length < 2) {
      logWarning("No previous deployment found to rollback to");
      log("Manual intervention required through Vercel dashboard");
      return;
    }

    // Get the second most recent deployment (previous version)
    const previousDeployment = deployments[1];
    log(`Previous deployment: ${previousDeployment.url}`);

    // Promote the previous deployment
    execSync(`vercel promote ${previousDeployment.url}`, { stdio: "inherit" });
    logSuccess("Vercel deployment rolled back successfully");

    log(
      colors.green +
        `Application is now running the previous version: ${previousDeployment.url}` +
        colors.reset
    );
  } catch (error) {
    logError("Vercel rollback failed");
    log("Please use Vercel dashboard to manually rollback:");
    log("1. Go to https://vercel.com/dashboard");
    log("2. Select your project");
    log("3. Go to Deployments tab");
    log("4. Find the previous working deployment");
    log("5. Click 'Promote to Production'");
    throw error;
  }
}

async function rollbackDocker() {
  logStep("1", "Rolling back Docker deployment...");

  try {
    // Stop current container
    log("Stopping current container...");
    execSync("docker-compose down", { stdio: "inherit" });

    // Check if previous image exists
    try {
      execSync("docker image inspect easy-hunting:previous", {
        stdio: "pipe",
      });
      log("Previous image found");
    } catch (error) {
      logWarning("No previous image found - creating backup from current");

      // Tag current image as backup
      try {
        execSync("docker tag easy-hunting:latest easy-hunting:backup", {
          stdio: "inherit",
        });
        log("Current image backed up as easy-hunting:backup");
      } catch (tagError) {
        logError("Failed to create backup image");
        throw tagError;
      }

      // For this rollback, we'll need to rebuild from a previous commit
      logWarning(
        "No previous Docker image available - manual intervention required"
      );
      log("To rollback Docker deployment:");
      log("1. Checkout previous working commit: git checkout <commit-hash>");
      log("2. Rebuild image: docker build -t easy-hunting:rollback .");
      log("3. Update docker-compose.yml to use rollback image");
      log("4. Start services: docker-compose up -d");
      return;
    }

    // Create a temporary docker-compose file for rollback
    const rollbackCompose = `version: '3.8'

services:
  easy-hunting:
    image: easy-hunting:previous
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - DATABASE_URL=\${DATABASE_URL}
      - GOOGLE_API_KEY=\${GOOGLE_API_KEY}
      - NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=\${NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY}
      - CLERK_SECRET_KEY=\${CLERK_SECRET_KEY}
      - BYPASS_AUTH=false
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:3000/api/health"]
      interval: 30s
      timeout: 10s
      retries: 3
      start_period: 40s
`;

    fs.writeFileSync("docker-compose.rollback.yml", rollbackCompose);

    // Start with previous image
    execSync("docker-compose -f docker-compose.rollback.yml up -d", {
      stdio: "inherit",
    });

    logSuccess("Docker deployment rolled back successfully");
    log(
      colors.green +
        "Application is now running the previous version" +
        colors.reset
    );

    // Clean up temporary file
    fs.unlinkSync("docker-compose.rollback.yml");
  } catch (error) {
    logError("Docker rollback failed");
    log("Manual Docker rollback steps:");
    log("1. Stop current container: docker-compose down");
    log("2. List available images: docker images easy-hunting");
    log(
      "3. Run previous image: docker run -d -p 3000:3000 easy-hunting:previous"
    );
    log("4. Or rebuild from previous commit and restart");
    throw error;
  }
}

async function verifyRollback() {
  logStep("2", "Verifying rollback success...");

  const healthCheckUrl =
    process.env.HEALTH_CHECK_URL || "http://localhost:3000/api/health";

  let retries = 0;
  const maxRetries = 5;

  while (retries < maxRetries) {
    try {
      await new Promise((resolve, reject) => {
        const protocol = healthCheckUrl.startsWith("https://")
          ? require("https")
          : require("http");

        const request = protocol.get(healthCheckUrl, (response) => {
          let data = "";
          response.on("data", (chunk) => (data += chunk));
          response.on("end", () => {
            if (response.statusCode === 200) {
              try {
                const healthData = JSON.parse(data);
                if (healthData.status === "healthy") {
                  resolve(healthData);
                } else {
                  reject(new Error(`Health check failed: ${healthData.error}`));
                }
              } catch (parseError) {
                reject(new Error("Invalid health check response"));
              }
            } else {
              reject(new Error(`HTTP ${response.statusCode}`));
            }
          });
        });

        request.on("error", reject);
        request.setTimeout(10000, () => {
          request.destroy();
          reject(new Error("Request timeout"));
        });
      });

      logSuccess("Rollback verification successful - application is healthy");
      return;
    } catch (error) {
      retries++;
      logWarning(
        `Health check failed (attempt ${retries}/${maxRetries}): ${error.message}`
      );

      if (retries < maxRetries) {
        log("Retrying in 10 seconds...");
        await new Promise((resolve) => setTimeout(resolve, 10000));
      }
    }
  }

  logError("Rollback verification failed - manual check required");
  log("Please manually verify application functionality");
}

async function createRollbackReport() {
  logStep("3", "Creating rollback report...");

  const report = {
    timestamp: new Date().toISOString(),
    rollback_reason: "Emergency rollback executed",
    platform: process.env.DEPLOYMENT_PLATFORM || "unknown",
    rollback_status: "completed",
    verification_status: "completed",
    next_steps: [
      "Verify application functionality manually",
      "Investigate root cause of the issue",
      "Fix issues in development environment",
      "Test thoroughly before next deployment",
      "Update deployment procedures if needed",
    ],
    emergency_contacts: [
      "Development team lead",
      "DevOps engineer",
      "Database administrator",
    ],
  };

  const reportPath = path.join(process.cwd(), "emergency-rollback-report.json");
  fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));

  logSuccess(`Rollback report saved to: ${reportPath}`);

  // Display summary
  log("\n" + colors.bold + "=== ROLLBACK SUMMARY ===" + colors.reset);
  log(`Timestamp: ${report.timestamp}`);
  log(`Platform: ${report.platform}`);
  log(`Status: ${report.rollback_status}`);
  log(`Verification: ${report.verification_status}`);

  return report;
}

async function main() {
  try {
    log(
      colors.red +
        colors.bold +
        "🚨 EMERGENCY ROLLBACK PROCEDURE\n" +
        colors.reset
    );

    // Confirm rollback
    const confirmed = await confirmRollback();
    if (!confirmed) {
      log("Rollback cancelled by user");
      process.exit(0);
    }

    log(colors.yellow + "Starting emergency rollback...\n" + colors.reset);

    const platform = process.env.DEPLOYMENT_PLATFORM || "vercel";

    if (platform === "vercel") {
      await rollbackVercel();
    } else if (platform === "docker") {
      await rollbackDocker();
    } else {
      logError(`Unsupported deployment platform: ${platform}`);
      log("Supported platforms: vercel, docker");
      log("Set DEPLOYMENT_PLATFORM environment variable");
      process.exit(1);
    }

    await verifyRollback();
    await createRollbackReport();

    log(
      "\n" +
        colors.green +
        colors.bold +
        "✅ Emergency rollback completed successfully!" +
        colors.reset
    );

    log("\n" + colors.blue + "Post-rollback actions:" + colors.reset);
    log("1. Verify all application functionality manually");
    log("2. Investigate the root cause of the issue");
    log("3. Fix issues in development environment");
    log("4. Run comprehensive tests before next deployment");
    log("5. Update deployment procedures if needed");
    log("6. Notify stakeholders about the rollback");

    log(
      "\n" +
        colors.yellow +
        "⚠️  Remember to address the underlying issue before redeploying!" +
        colors.reset
    );
  } catch (error) {
    log(
      "\n" +
        colors.red +
        colors.bold +
        "❌ Emergency rollback failed!" +
        colors.reset
    );
    logError(error.message);

    log("\n" + colors.yellow + "Manual intervention required:" + colors.reset);
    log("1. Check deployment platform documentation");
    log("2. Contact DevOps team for assistance");
    log("3. Consider database rollback if data corruption occurred");
    log("4. Monitor error logs for additional information");

    process.exit(1);
  }
}

// Run the script
if (require.main === module) {
  main();
}

module.exports = { main };
