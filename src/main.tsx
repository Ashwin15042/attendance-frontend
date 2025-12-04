import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { BrowserRouter } from "react-router-dom";
import { Auth0Provider } from "@auth0/auth0-react";
import { AttendanceProvider } from "./components/Context/AttendanceContext";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <BrowserRouter>
      <Auth0Provider
        domain="dev-poqy4spjbjwnqvdy.us.auth0.com"
        clientId="UOBO1ScpywdPzgRAbrtQUPUkDJYeJejx"
        authorizationParams={{
          redirect_uri: window.location.origin + "/dashboard",
          audience: "https://dev-poqy4spjbjwnqvdy.us.auth0.com/api/v2/",
          scope: "openid profile email",
        }}
        cacheLocation="localstorage"
      >
        <AttendanceProvider>
          <App />
        </AttendanceProvider>
      </Auth0Provider>
    </BrowserRouter>
  </React.StrictMode>
);
