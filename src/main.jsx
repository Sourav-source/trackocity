import React, { Suspense, lazy } from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import App from "./App";
import { Provider } from "react-redux";
import { persistedStore, store } from "./redux/store";
// import { PersistGate } from "reduxjs-toolkit-persist/integration/react";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
// import { persistQueryClient } from "@tanstack/react-query-persist-client";
// import { createWebStoragePersistor } from "@tanstack/react-query-persist-client/web-storage";

const root = ReactDOM.createRoot(document.getElementById("root"));

const PersistGate = lazy(() =>
  import("reduxjs-toolkit-persist/integration/react").then((module) => ({
    default: module.PersistGate,
  }))
);

// Initialize React Query Client
const queryClient = new QueryClient();
// const localStoragePersistor = createWebStoragePersistor({
//   storage: window.localStorage,
// });
// persistQueryClient({
// queryClient,
// persistor: localStoragePersistor,
// });

root.render(
  <Provider store={store}>
    <QueryClientProvider client={queryClient}>
      <Suspense fallback={<div></div>}>
        {window.location.pathname === "/" ||
        window.location.pathname === "/sign-up" ||
        window.location.pathname === "/sign-in" ? (
          <App />
        ) : (
          <PersistGate persistor={persistedStore}>
            <App />
          </PersistGate>
        )}
      </Suspense>

      {/* Add React Query Devtools */}
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  </Provider>
);