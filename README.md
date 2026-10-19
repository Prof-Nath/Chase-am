# CHASE AM! — private source-history backup

A game under THE BLUES. Catch Me If You Fit!

This repository was verified private and empty before this archival backup. The preserved development repository has not been restarted or rewritten.

## Exact source checkpoint

- Branch: `work/android-team-repairs-1.0`
- Source commit: `e36e48cd1115dd067f7d7e7b8fd5208c1b8a9a36`
- Full-history recovery file: `backups/CHASE-AM-Beta2-all-history.bundle`
- SHA256: `cb41146127c38276ddd3afbf7cd1b45095b678c10ec3bf3710b194a0ed7e8444`
- Size: 9,509,266 bytes; 13 development branches, 13 checkpoint tags, 16 original commits.

The bundle preserves original commits/trees/blobs/refs including Canvas 0.3/0.4 and all subsequent 3D releases. `main` here is an archival receipt, not the original development branch. Its GitHub commit differs from the source commit above. A live branch/tag mirror remains pending a normal authorized Git push; the connector used for this backup cannot reproduce exact commit metadata. Do not force-push or overwrite this archive history.

## Restore the editable project

Download or clone this private repository using your own official GitHub sign-in. Then:

```sh
sha256sum backups/CHASE-AM-Beta2-all-history.bundle
git clone --mirror backups/CHASE-AM-Beta2-all-history.bundle chase-am-history.git
git -C chase-am-history.git fsck --full
git clone chase-am-history.git chase-am
cd chase-am
git switch work/android-team-repairs-1.0
git rev-parse HEAD
npm ci
npm run test:all
npm run build
```

The source-and-history ZIP delivered in chat also contains archived JS/network dependencies for offline rebuilding; this bundle contains tracked source/history only. Native Android rebuilding needs JDK17, Android SDK35/build-tools35 and Gradle8.11.1. Run tests first, then `npm run android:prepare:3d` last before `android/gradlew assembleDebug` because Canvas packaging tests use the same ignored Android HTML asset. Read `docs/beta/REPAIR_HANDOFF.md` and `docs/beta/ANDROID_ACCEPTANCE.md` after restoration.

No physical Samsung A14, GPU/browser or two graphical-client acceptance has been completed. A built debug APK is not proof of phone playability. The owner's repeated download-link error is still an access issue awaiting confirmation. No public hosting, advertisements, paid services or outside invitations are enabled by this backup.
