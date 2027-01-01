import { createRoot } from "react-dom";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import "./style.css";
createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>,
);
