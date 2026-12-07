# Express CI/CD Demo on Azure App Service

A small Node.js + Express web app that deploys itself to Azure App Service on every push to the `main` branch, through a GitHub Actions pipeline.

Built by Miraat Gupta as Module 7 (CI/CD and routing middleware) of the iQTech internship Azure training.

## Live links

- Live app: https://express-cicd-miraat.azurewebsites.net
- Pipeline runs: https://github.com/gmiraat-lgtm/express-cicd-demo/actions

## How the pipeline works

    git push (laptop) -> GitHub repo (main) -> GitHub Actions: CI stage -> CD stage -> Azure App Service -> live URL

Nobody deploys this app by hand. The push to `main` is the only manual action, because the workflow in `.github/workflows/deploy.yml` is set to start on every push to that branch.

The workflow runs on a fresh Ubuntu machine provided by GitHub, so every build starts from a clean slate rather than from the developer's laptop.

1. **Checkout** - the runner downloads the exact commit that was pushed.
2. **Set up Node.js** - the runner installs Node.js 22.
3. **CI stage (`npm ci`)** - installs the exact dependency versions pinned in `package-lock.json`. If this step fails, the run stops here, so a broken build never reaches the live site.
4. **CD stage (`azure/webapps-deploy@v3`)** - uploads the app to the App Service `express-cicd-miraat`, which then restarts on the new code.

A push is usually live in about three minutes. Because no one has to approve the release, this is continuous deployment rather than continuous delivery.

## How GitHub is connected to Azure

The connection lives on the GitHub side, in two places.

- **Repository secret `AZURE_WEBAPP_PUBLISH_PROFILE`** - holds the App Service's publish profile, the deployment credential Azure issues for this app. It was piped straight from the Azure CLI into the GitHub CLI, so it was never displayed anywhere. GitHub stores it encrypted, so it cannot be read back, only replaced.
- **The deploy step in `deploy.yml`** - names the target app and hands the secret to the deploy action, which uses it to log in to Azure and upload the code.

Because the link was set up from GitHub rather than from the Azure portal's Deployment Center, the portal does not list GitHub as a source. Azure simply accepts the upload from whoever holds a valid publish profile.

## The app and its routing middleware

| Route | What it returns |
|---|---|
| `/` | Home page with the current version banner |
| `/about` | Short description and the app version |
| `/api/info` | JSON with the app name, version and server time |
| `/admin` | Protected page, guarded by route-level middleware |

- **Application-level middleware** - a logger registered with `app.use()`, so it runs on every request and records its method and URL.
- **Route-level middleware** - `requireKey`, attached only to `/admin`. It answers 403 Forbidden unless the URL carries the demo key (`/admin?key=iqtech123`). With the key, it calls `next()`, so the request reaches the page.

The version banner (`const VERSION` in `app.js`) changes with every release, so each deployment is visible at a glance.

## Run it locally

    npm ci
    npm start

Then open http://localhost:3000.

## Deploy a change

    git add .
    git commit -m "Describe the change"
    git push

The push starts the pipeline by itself. Watch it on the Actions tab, then refresh the live URL.

## Why App Service and not a VM

The previous module (autoscaling and load balancing) found that this Azure Free Trial subscription blocks inbound internet traffic to VM public endpoints, so GitHub's runners could not reach a VM to deploy to it. App Service is deployed through Azure's management plane instead, which the trial allows, so it became the target.
