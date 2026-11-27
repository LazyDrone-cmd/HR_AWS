import Parse from "parse";

const appId = import.meta.env.VITE_PARSE_APP_ID;
const jsKey = import.meta.env.VITE_PARSE_JS_KEY;
const serverURL = import.meta.env.VITE_PARSE_SERVER_URL;

if (!appId || !jsKey || !serverURL) {
  console.warn(
    "Parse configuration is incomplete. Set VITE_PARSE_APP_ID, VITE_PARSE_JS_KEY and VITE_PARSE_SERVER_URL in your .env file.",
  );
}

Parse.initialize(appId || "", jsKey || "");
Parse.serverURL = serverURL || "https://parseapi.back4app.com/";

export default Parse;
