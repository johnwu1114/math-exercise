import React from "react";
import ReactDOM from "react-dom";
import "./styles/main.css";
import { resolveLanguage } from "./i18n";
import App from "./app.jsx";

const lang = resolveLanguage();
const rootElement = document.getElementById("root");

// react-snap 的快照只在「同一個網址、同一個語系」時 hydrate，沿用已畫出的 DOM、不清空重建。
// 404.html 會被拿來回應任何不存在的網址，語系也可能被偵測成別的，這兩種情況內容對不上，改走完整 render。
const snapshot = rootElement.firstElementChild;
if (snapshot
  && snapshot.getAttribute("data-lang") === lang
  && snapshot.getAttribute("data-path") === window.location.pathname) {
  ReactDOM.hydrate(<App />, rootElement);
} else {
  ReactDOM.render(<App />, rootElement);
}
