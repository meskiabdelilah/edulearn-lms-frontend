import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import { Provider } from "react-redux";
import { store } from "./app/store";
import AppQueryProvider from "./app/AppQueryProvider";
import App from "./App";
import "./index.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        <AppQueryProvider>
          <App />
        </AppQueryProvider>
      </BrowserRouter>
    </Provider>
  </StrictMode>,
);
