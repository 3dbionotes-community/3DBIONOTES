import React from "react";
import ReactDOM from "react-dom";
import { App } from "./webapp/components/app/App";

declare global {
    interface Window {
        gtag: (...args: any[]) => void;
        dataLayer: any[];
    }
}

async function main() {
    ReactDOM.render(<App />, document.getElementById("root"));
}

main();
