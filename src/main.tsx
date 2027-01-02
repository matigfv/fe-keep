import { createRoot } from "react-dom/client";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "./index.css";
import i18n from "./i18n/config";
import Root from "./Root";
import { decodeOnLanguageChange } from "./utils/decodeOnLanguageChange";

decodeOnLanguageChange(i18n);

createRoot(document.getElementById("root")!).render(<Root />);
