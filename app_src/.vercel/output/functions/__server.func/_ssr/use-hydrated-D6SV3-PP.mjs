import { s as __toESM } from "../_runtime.mjs";
import { Kt as require_react } from "../_libs/@tanstack/react-router+[...].mjs";
// node_modules/.nitro/vite/services/ssr/assets/use-hydrated-D6SV3-PP.js
var import_react = /* @__PURE__ */ __toESM(require_react());
function useHydrated() {
	const [ready, setReady] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => setReady(true), []);
	return ready;
}
export { useHydrated as t };
