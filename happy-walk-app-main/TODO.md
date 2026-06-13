# TODO - Connect live location to backend API

- [ ] Inspect current worker/SSR setup (`src/server.ts`, `start.ts`, router preloads)
- [ ] Add a worker API handler for live location updates, e.g. `POST /api/location/share`
- [ ] Add a worker API handler for walk sessions (optional), e.g. `POST /api/walk/start` and `POST /api/walk/arrived`
- [ ] Update frontend `shareLocationWith()` to call the worker endpoint with `{phone,name,coords,link}` before sending SMS/share/deep-link
- [x] Optionally add periodic updates from `walk.tsx` (auto-resend) to backend

- [ ] Run `npm run build` and `npm run dev` and verify backend logs show requests
- [ ] (If required) add CORS / same-origin handling so browser can call the worker endpoints

