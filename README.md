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
