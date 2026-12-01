# Johor preview deployment

Pilot only. The deployment branch `deploy/johor-preview` runs the existing Studio validation suite. GitHub packages the same tested `dist` only after all checks. No artifact is published from PRs, forks, or main by this pilot. Inherit the protected main starting point; only trusted project maintainers should be able to update the pilot branch. Restrict force pushes and do not merge this pilot into main before review.

Install the deployer as root-owned executable code, run it as a dedicated no-login user, and give this user write access only to its own staging document root (for example `/srv/happyhands-preview-cd`). Do not run GitHub-built files as server code. The pull job needs a single-repository fine-grained token with **Actions: read**, kept in a root-only file via systemd `LoadCredential`. Never put it in a checkout, browser URL, or shell history. GitHub runner needs no server credentials.

For the first activation, run the service manually, then point only an isolated preview virtual host to the new `current` directory (existing official website routing remains intact). Preview must be noindex and must serve existing path conventions. Confirm actual HTTPS portal and assets through the preview virtual host before enabling a timer.

Keep the prior version directory. To revert an existing activation, invoke the deployer with the same root and `--rollback <40-character SHA>` as the service account. This pins the previous revision by pausing further automation. Check the preview URL after rollback; remove the staging-root `.paused` marker only when ready to resume. Never delete production directories when pruning staging releases. The deployer reserves disk for staging and halts before upload extraction when the budget is exhausted.
