# Private GitHub preservation — pending authentication

Intended repository: `Prof-Nath/chase-am`, private. No successful creation/push is claimed. Lookup returned 404, which may mean absent or inaccessible. Complete secure sign-in, inspect the repository and concurrent work, and verify private visibility before pushing.

The full-history bundle can be restored independently of any service. After extracting the release, in a new directory:

```sh
git clone --branch work/mobile-readiness-0.4 CHASE-AM-0.4-History.bundle chase-am
cd chase-am
git remote add github https://github.com/Prof-Nath/chase-am.git
```

If the repository is absent, create it as PRIVATE without initializing a README, license or .gitignore. If it already has commits, fetch and compare them before pushing; do not overwrite remote work.

For a verified empty private repository, push the current development branch and retained milestones:

```sh
git push github work/mobile-readiness-0.4 work/solo-reliability-0.3 work/first-chase-2026-10-16 checkpoint/v0.3
git ls-remote github refs/heads/work/mobile-readiness-0.4
git rev-parse HEAD
```

The two SHA values must match. Inspect the remote file tree, history and private badge before reporting a completed backup. Never use --force or publish this repository. Do not point any command at Blue Studio, NathLab or Opportunity Checker.
