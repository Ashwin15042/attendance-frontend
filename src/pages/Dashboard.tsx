import React, { useEffect, useState } from "react";
import { useAuth0 } from "@auth0/auth0-react";
import axios from "axios";
import { verifyAuth0Token } from "../api";

const Dashboard = () => {
  const { getAccessTokenSilently, getIdTokenClaims, user, isAuthenticated } =
    useAuth0();
  const [token, setToken] = useState("");
  const [djangoToken, setDjangoToken] = useState("");

  useEffect(() => {
    const fetchToken = async () => {
      try {
        const accessToken = await getAccessTokenSilently({
          authorizationParams: {
            audience: "https://dev-poqy4spjbjwnqvdy.us.auth0.com/api/v2/",
          },
        });

        console.log("✅ Auth0 Access Token:", accessToken);
        setToken(accessToken);

        const claims = await getIdTokenClaims();
        console.log("User Email:", claims?.email);

        const res = await verifyAuth0Token(accessToken);

        if (res.auth_token) {
          localStorage.setItem("authToken", res.auth_token);
          setDjangoToken(res.auth_token);
          console.log("Django Token Saved:", res.auth_token);
        } else {
          console.warn("No django token returned.");
        }
      } catch (err) {
        console.error("Error during Auth flow:", err);
      }
    };

    if (isAuthenticated) fetchToken();
  }, [isAuthenticated, getAccessTokenSilently, getIdTokenClaims]);

  return (
    <div>
      <h1>Hello, {user?.name}</h1>
      {/* <p>Auth0 Token: {token ? "✅ Received" : "⏳ Fetching..."}</p>
      <p>Django Token: {djangoToken ? djangoToken : "⏳ Generating..."}</p> */}
    </div>
  );
};

export default Dashboard;
