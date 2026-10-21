# CHASE AM! Beta 4 private source and history preservation

Verified original source checkpoint: `e7507b3720d417d5f8217a805ac2d3c014673877`
Original source branch: `work/android-repair-recovered-20261020`
GitHub preservation branch: `work/beta4-private-preservation-20261021`

## Contents and integrity

All 178 tracked files from the verified checkpoint are present at their original paths, with unchanged Git blob hashes and executable permissions. This includes gameplay source, character models, textures, audio, Android Activity/manifest/build configuration, Gradle wrapper, tests, build scripts, licenses and documentation.

The seven tracked legacy HTML exports are retained because the existing build script uses them as inputs. Untracked APKs, dependency directories, build outputs and signing keys are excluded. A credential-pattern scan of all 391 recoverable history blobs found no matches for the scanned private-key and common token formats; this is not a guarantee against every possible secret format.

`source-manifest.json` lists the source files, original Git blob hashes, sizes and SHA-256 checksums.

The original complete 25-commit Git history is preserved in four Base64-encoded archive parts. Every encoded part was retrieved from GitHub and compared byte-for-byte with the original transfer input. The decoded archive is 19,749,142 bytes with SHA-256:

`b2fa7d783961fa33dd306ff5d829ab06929fd7d830d5abdf37185d9cabdb8052`

The original bundle was restored to a separate checkout; `git fsck --full` passed, HEAD matched the verified checkpoint, and the recovered history contained 25 commits.

## Restore original Git history

With Python 3 and Git installed, clone this preservation branch, change into it, then run:

```sh
python3 recovery/restore-history.py ../chase-am-beta4-full-history
```

On Windows, `py -3 recovery/restore-history.py ../chase-am-beta4-full-history` also works when the Python launcher is installed.

The script requires a new destination directory, validates the archive checksum, restores the original branch, checks Git integrity and confirms the original checkpoint and commit count. It never pushes to GitHub.

The GitHub branch itself uses new snapshot commits descending from the repository's existing main commit. The original 25 commits and their original SHAs are recoverable through the archive; they are not presented as the native ancestry of this snapshot branch.

## Scope

This is a private source-preservation operation. No public publication, deployment, release, signing credentials or APK is included. Existing main and repository privacy must remain unchanged. Android A14 acceptance remains a separate device test.
