# Optional secure deletion and Cloudinary setup

This repository contains an **opt-in, undeployed** Firebase Functions flow. With matching rules and Cloudinary configuration, it can delete verified managed uploads before deleting a subject, topic or concept, and can resume large deletions. The default client flow remains in place unless explicitly enabled. Local tests use mocks; no production Firebase or Cloudinary account has been verified here.

## 1. Protect existing data and rules first

Back up and review the **actual deployed Firestore rules**, which are not in this repository. Do not deploy the example below as a replacement. Firestore `allow` clauses are ORed: appending a restrictive rule alongside a broad allow does **not** secure it. Every existing client write path for `subjects`, `topics`, and `concepts`, including older clients and recursive/wildcard matches, must enforce the account-wide lock, and client-side deletes must be denied. All other privileged server writers must honor the lock too. `managedAssets` and deletion manifest entries must be writable only by the trusted server; the client must never be able to forge an ownership record. Users may only get their own lock for the progress banner.

Merge the following *pattern* into the real rules, preserving existing authorization and validation. This is not a complete ruleset:

```rules
function signedIn() { return request.auth != null; }
function workspaceUnlocked() {
  return signedIn() && !exists(/databases/$(database)/documents/deletionLocks/$(request.auth.uid));
}
// Add workspaceUnlocked() and owner/schema checks to every existing create and
// update allow for subjects, topics AND concepts. Deny all client deletes for
// those collections and keep their existing authorized read rules. Remove any
// alternate broad allow that could bypass these checks.
match /deletionLocks/{uid} {
  allow get: if signedIn() && request.auth.uid == uid;
  allow list, create, update, delete: if false;
  match /{privateDocument=**} { allow read, write: if false; }
}
match /managedAssets/{assetId} { allow read, write: if false; }
```

## 2. Configure and stage the backend

1. Deploy the `deletion` functions codebase to a **staging** Firebase project after merging and testing the rules. Node 22, a suitable billing plan, and Firebase/Cloudinary permissions may be required. Configure the runtime secrets `CLOUDINARY_API_KEY` and `CLOUDINARY_API_SECRET` through Firebase Secret Manager, not source, Vite variables, logs, CLI arguments, or chat. Set non-secret `CLOUDINARY_CLOUD_NAME` in the Functions runtime environment. Set `NOTES_DELETION_RULES_READY=true` and `NOTES_MANAGED_CLOUDINARY_READY=true` only after the matching rules, provider account and all privileged writers have been verified. These flags are operator attestations, not automatic security checks; unset flags fail closed. All callable functions in this codebase bind the two secrets, so provision them before deployment.
2. Build the frontend with `VITE_ENABLE_SAFE_DELETION=true` and `VITE_ENABLE_MANAGED_CLOUDINARY=true`. Both are required for managed uploads. Optionally set `VITE_FIREBASE_FUNCTIONS_REGION` (default `us-central1`). Never put the Cloudinary secret in a `VITE_` variable. With flags off, existing uploads stay on the legacy unsigned flow. Client-side note deletion does not delete remote files and removes the note’s references to them; the user is warned before deletion. Do not disable an existing unsigned preset or deploy client-delete-denying rules until replacement clients and all writers have been coordinated; old versions otherwise break.
3. Test actual rules (including recursive matches), authentication, cross-account forgery, cloud verification, external failures, CDN invalidation, retry, interruptions, concurrent editors, 500+ records, page limits and uploads including 5 MB images and 10 MB files in emulators/staging. Callable requests carry base64 file data, so verify runtime request size, memory and billing limits. Configure appropriate App Check, abuse/rate controls and quotas for the project before public rollout. These unit tests do not replace staging or a security review.

## 3. Legacy Cloudinary uploads

Old unsigned uploads contain client-writable `publicId` values and do **not** prove ownership. They remain blocked from automatic deletion. Do not bulk-register them based solely on a user's note. An authorized administrator must independently verify the real account owner, provider asset and any sharing, back up data, and review each asset. The local admin-only `functions/tools/registerLegacyAsset.js` can then register one verified `notes-app/` image or raw file on one matching concept:

```text
node functions/tools/registerLegacyAsset.js <uid> <concept-id> <image|raw> <public-id> --i-verified-ownership
```

Run it only in an approved administrative environment with Application Default Credentials and Cloudinary settings provided securely; **never put credentials in arguments or chat**. It verifies the provider record and exact saved URL, checks the user, existing registry entries and active deletion lock, and transactionally adds a registry reference without replacing note text. The acknowledgement is an operator assertion, not proof that the program can establish ownership. Review/register every legitimate reference to a shared asset; the backend refuses deletion when another note in the same account still references it. Unsupported URLs, provider/account mismatches, conflicting metadata and ambiguous ownership need manual review and stay blocked. The tool is excluded from the deployed Functions package.

## 4. Behavior and limitations

- A per-account server lock is created before scanning user-owned documents. The backend verifies each managed asset against a server-only registry and checks for remaining references within the same account. A durable manifest is saved before deletion. Each confirmed Cloudinary asset is destroyed first with invalidation requested; the registry and manifest entry are removed transactionally afterward. Retrying after a crash accepts a provider-confirmed `not found`. Only after assets are processed are Firestore documents deleted in batches of 150 with a durable cursor; the target is in the final batch. Parent statistics are updated before unlocking. A failed job remains locked and must be retried; preparation can be canceled only before external deletion starts. Some files or batches may already be deleted if a job fails.
- Managed uploads are sent through the authenticated function, which issues a server-side signed Cloudinary request, verifies the result using Cloudinary's API, and records ownership in the server-only registry. The signature and API secret never reach the browser. The current app has no automatic safe cleanup for **abandoned drafts, uploads interrupted before verification, or files merely removed from an editor**; unlinking a file warns that it is not deleted from Cloudinary. Those registry entries require a separately reviewed cleanup process. Never automatically delete them merely because no saved note refers to them: an unsaved draft may still use them.
- A provider may retain backups, and CDN invalidation is asynchronous. The app cannot erase previously downloaded files, external links, external shares, provider backups or data on a device that remains offline. Same-account shared references are checked; references in other accounts or outside this app cannot reliably be discovered. Confirm sharing and provider retention before deletion.
- Existing orphaned Firestore records are not automatically deleted. Use the read-only review and a separately reviewed recovery/cleanup process. Planning and statistics currently read all of the user's subjects, topics and concepts; large accounts may incur substantial Firestore costs or exceed runtime resources. The 10-minute lease exceeds the 9-minute function maximum, and a crashed job may need to wait for the lease before retrying. Close old tabs after deployment.
