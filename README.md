# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

## Workspace tools

- The header search and sidebar Search page search subject, topic, and concept **titles and descriptions** (not note bodies). Results open the existing workspace navigation.
- Use the bookmark icon on a concept to save or remove it. Bookmarks are stored as the `isBookmarked` field on the user's existing Firestore concept documents and follow the account across devices. Existing Firestore security rules must allow the signed-in owner to update this field; this repository does not contain the deployed rules.
- Recently opened topics and concepts are stored as IDs in the browser's local storage, separately per signed-in user (up to 20 entries). History does not sync between devices; clearing browser storage removes it. Deleted items are omitted from the view.
- Dark mode and the workspace sort preference are stored in the current browser. Sorting supports the original order, name, most recently created, or most recently updated; missing dates sort last.

Run `npm test` for the workspace and editor tests and `npm run build` for a production build. Test Firestore permissions, authentication and mobile layouts against the actual Firebase project before deployment.

Workspace search, bookmarks, recent history, planned topics, offline-note lists and concept flashcard management show at most 10 entries per page. Search and filters apply to the full list before paging; page selection adjusts when items are removed. Existing subject/topic page sizes remain unchanged. Recent history still stores up to 20 entries on the device.

## Study and selected offline notes

- Each concept's **Study tools** has a revision status, up to 12 tags, and up to 30 manually written question/answer flashcards. Search can filter concepts by tag. The sidebar's Flashcards page reviews cards across the workspace and links back to their concepts.
- Use **Plan study** on a topic to set or remove a date. The sidebar planner groups overdue, today, the remainder of the current Monday–Sunday week, and later dates according to the device's local calendar. There are no reminders.
- Study fields are stored on existing concept/topic documents. Writes use online Firestore transactions and do not replace note content. Tag/card changes use the latest server state; editing or deleting a card is rejected if that card changed since it was opened. Concurrent revision-status or planned-date changes are last successful transaction wins. Existing deployed Firestore rules (not present in this repository) must permit owner reads and updates to these fields.
- **Save text offline** explicitly saves a read-only text snapshot of one selected concept to IndexedDB on the current browser/device. Nothing else is saved to the offline notes store. Snapshots exclude images, files, links and separate code-snippet attachments. They are not encrypted by the app and remain after sign-out; avoid shared devices. After an authoritative online sync, confirmed deleted concepts are removed from this device’s offline store. A device that stays offline cannot learn about a remote deletion. Browser eviction/private browsing can remove them. Account filtering in the UI is not a substitute for device security.
- Offline access requires a production build served over HTTPS (or localhost), successful initial service-worker installation and a previously authenticated session still available in the browser. Save and verify selected notes while connected before relying on them offline. The service worker precaches only the public app shell, not Firebase responses. Offline notes are static snapshots: no offline editing or automatic syncing, so they cannot overwrite server changes. After editing online, explicitly **Refresh offline copy** to fetch the latest server version; a failed refresh leaves the previous copy intact. The saved date is shown so old snapshots can be identified. Signing out while offline or authentication/session expiration may prevent access until online sign-in.
- Service-worker updates wait until old app tabs are closed rather than force-reloading an active editor. Firebase Hosting configuration controls caching of hashed assets and the service worker; nothing here deploys changes automatically. Verify service worker, authentication persistence, storage limits, deployed security rules and responsive behavior on real devices before relying on offline access.


## Deletion safety and disconnected data

- In the default client flow, subject/topic/concept deletion requires an online server read, checks ownership and resolves legacy descendant chains before committing a single batch. If a lookup fails or the batch would contain more than 500 documents, deletion is stopped and no batch is committed; delete smaller branches first. This client-side safeguard cannot lock out concurrent writes. An optional, undeployed server flow for larger deletions and verified managed files is described in [deletion deployment](docs/deletion-deployment.md); it requires integration with the actual deployed rules and staging verification before enabling.
- **Default Spark-compatible deletion deletes Firestore notes only:** uploaded files and images remain in Cloudinary or other storage, their public links may continue working, and their references in deleted notes are lost. Confirm the warning before deleting and keep your own backup or file inventory if later cleanup is needed.
- The optional server flow can delete Cloudinary assets created by the managed upload path after verifying its server-only ownership registry. It is disabled and undeployed until the real rules and provider configuration are reviewed. In that backend flow legacy unsigned uploads remain blocked until an administrator independently verifies ownership and registers them; see [deployment and migration](docs/deletion-deployment.md). Files merely removed in the editor or left in abandoned drafts are not automatically deleted from Cloudinary. External links, downloaded files, provider backups and disconnected devices are outside the app’s control. Never put a Cloudinary secret in frontend code.
- Sidebar → **Review disconnected notes** is a read-only diagnostic once all three collections are server-synced. It lists topics and concepts whose parent chain cannot be resolved, including old records; it does not modify or delete them. Missing relationships alone do not prove a user intended deletion. Old orphan records cannot safely be mass-deleted without a separate reviewed recovery/cleanup process.
- This repository does not contain the deployed Firestore rules or production service credentials. Tests mock Firebase and cannot prove production permissions, Cloudinary cleanup, concurrent deletion, or real-device behavior. Deploy only after reviewing existing rules and testing in a staging project.

### Receiving frontend updates

The app checks for service-worker updates when opened, when brought back into view (at most once per minute), and when connectivity returns. A waiting update shows a **New version available** notice. Save work in **all** open Notes tabs before choosing **Reload to update**. Only the tab which explicitly accepts the update reloads; there is no forced editor refresh and saved IndexedDB/offline notes are not cleared. An offline client cannot download a new build.

A browser still running a version from before this notice was added needs a one-time refresh: save all work, use Chrome DevTools → Application → Service Workers → Unregister for this site, close all Notes tabs/installed app windows, and reopen while online. Do not use Clear site data/Clear storage to update the app, since that can delete device-only offline notes. Firebase Hosting revalidates the entry HTML, worker registration script, and worker; hashed assets retain long-lived caching.

For a phone or an older app with no update notice, open **`/api/app-update.html`** on the same hosting domain in the browser. This static, uncached recovery page is deliberately under `/api/`, which is excluded from navigation interception by existing Notes service workers (it is not a backend API). Save unfinished work in every Notes tab before pressing **Update & open app**. It checks the root registration, waits for the new worker to install, explicitly activates that update, and returns to the app. It does not delete caches, IndexedDB, local storage, Firebase data or authentication. The page must be deployed to Hosting before it is usable; simply pushing a feature branch does not deploy it.
