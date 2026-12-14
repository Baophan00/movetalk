# MoveTalk Foundation 1 · L01

The React screen replaces the default student reflex hub. Pass the authenticated user ID as both userId and key, the existing screen as Legacy, and clipFor and voice from the host audio library. The old review route still opens the old deck. No credentials or server schema changes are needed. Ratings and bookmarks are local to each user and browser. Recordings stay in memory.

The public repository lacks the live reflex screen. For the Surge build, build.mjs adapts only the verified original release 1795938521308. Run npm install in this directory, npm test, then npm run build -- /absolute/path/to/a/copy/of/the/original/release. The adapter checks the original JS hash and route before writing a new hashed bundle, stylesheet and updated index. It preserves the original assets. Keep an untouched copy. For later source releases, mount Reflex.jsx directly in the React route with the same props. Do not deploy the older app root over the live release.
