import { createRoot } from "react-dom/client";
import App from "./game/App";
import "./game/index.css";
import "./center.css";
createRoot(document.getElementById("root")!).render(<App />);
