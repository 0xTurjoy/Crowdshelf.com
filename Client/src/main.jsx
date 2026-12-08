import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { RouterProvider } from "react-router-dom";
import { router } from "./Router.jsx/Router";
import AuthProviders from "./Providers/AuthProviders";

import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const queryClient = new QueryClient();
createRoot(document.getElementById("root")).render(
  <StrictMode>
    <AuthProviders>
     <QueryClientProvider client={queryClient}>
       <div className="min-h-screen bg-oat text-moss">
        <RouterProvider router={router} />

        {/* ✅ Toast Container (Modern Matcha & Oat floating pill) */}
        <ToastContainer
          position="bottom-right"
          autoClose={2800}
          hideProgressBar={false}
          newestOnTop
          closeOnClick
          pauseOnHover
          draggable
          theme="light"
          toastClassName="crowdshelf-toast"
          progressClassName="crowdshelf-toast-progress"
        />
      </div>
     </QueryClientProvider>
    </AuthProviders>
  </StrictMode>
);
