import React from "react";
import ReactDOM from "react-dom";
import reportWebVitals from "./reportWebVitals";
import App from "./webapp/pages/app/App";
import { HomeSearch } from "./webapp/pages/home-search/HomeSearch";
import "./index.css";
import { storageGarbageCollector } from "./data/storage-cache";

const appRoot = document.getElementById("root");
const homeSearchRoot = document.getElementById("home-react-search-root");

// Full app
if (appRoot) {
    ReactDOM.render(<App />, appRoot);
}

// Just the browser
if (homeSearchRoot) {
    ReactDOM.render(<HomeSearch />, homeSearchRoot);
}

reportWebVitals();
storageGarbageCollector();
