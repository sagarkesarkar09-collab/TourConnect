import React from "react";
import { createRoot } from "react-dom/client";
import {
  createBrowserRouter,
  RouterProvider,
  Navigate,
} from "react-router-dom";

import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";
import "bootstrap-icons/font/bootstrap-icons.min.css";
import "react-toastify/dist/ReactToastify.css";

import { Bounce, ToastContainer } from "react-toastify";
import LoggedInUserProvider from "./project_context/LoggedInUserContext.jsx";

// Common pages
import Login from "./common_component/Login.jsx";
import Register from "./common_component/Register.jsx";
import TouristHome from "./Tourist_component/Home.jsx";
import PackageDetails from "./Tourist_component/PackageDetails.jsx";

// Tourist pages
import TouristDashboard from "./Tourist_component/TouristDashboard.jsx";
import TouristProfile from "./Tourist_component/TouristProfile.jsx";

// Admin pages
import AdminHome from "./Admin_Component/Home.jsx";
import AdminDashboard from "./Admin_Component/AdminDashboard.jsx";
import User from "./Admin_Component/User.jsx";
import Tourist from "./Admin_Component/Tourist.jsx";
import Guide from "./Admin_Component/Guide.jsx";
import Hotel from "./Admin_Component/Hotel.jsx";
import Booking from "./Admin_Component/Booking.jsx";
import TourPackage from "./Admin_Component/TourPackage.jsx";
import Payment from "./Admin_Component/Payment.jsx";
import Review from "./Admin_Component/Review.jsx";
import Destination from "./Admin_Component/Destination.jsx";

// Hotel Owner pages
import HotelOwnerHome from "./HotelOwner_component/Home.jsx";
import RoomManagement from "./HotelOwner_component/RoomManagement.jsx";
import HotelBookings from "./HotelOwner_component/HotelBookings.jsx";
import MyHotels from "./HotelOwner_component/MyHotels.jsx";

// Guide pages
import GuideHome from "./Guide_component/Home.jsx";
import GuideDashboard from "./Guide_component/GuideDashboard.jsx";
import GuideProfile from "./Guide_component/GuideProfile.jsx";
import GuideTours from "./Guide_component/GuideTours.jsx";
import GuideBookings from "./Guide_component/GuideBookings.jsx";

const projectRoutes = createBrowserRouter([
  // Shared homepage
  {
    path: "/",
    element: <TouristHome />,
  },

  // Tour package details
  {
    path: "/package/:id",
    element: <PackageDetails />,
  },

  // Authentication
  {
    path: "/login",
    element: <Login />,
  },
  {
    path: "/register",
    element: <Register />,
  },

  // Tourist workspace
  {
    path: "/tourist-dashboard",
    element: <TouristDashboard />,
  },
  {
    path: "/tourist/profile",
    element: <TouristProfile />,
  },

  // Optional alternate tourist dashboard route
  {
    path: "/tourist",
    element: <Navigate to="/tourist-dashboard" replace />,
  },

  // Hotel Owner workspace
  {
    path: "/hotel-owner",
    element: <HotelOwnerHome />,
  },
  {
    path: "/hotel-owner/hotels",
    element: <MyHotels />,
  },
  {
    path: "/hotel-owner/rooms",
    element: <RoomManagement />,
  },
  {
    path: "/hotel-owner/bookings",
    element: <HotelBookings />,
  },

  // Guide workspace
  {
    path: "/guide",
    element: <GuideDashboard />,
  },
  {
    path: "/guide/home",
    element: <GuideHome />,
  },
  {
    path: "/guidedashboard",
    element: <Navigate to="/guide" replace />,
  },
  {
    path: "/guide/profile",
    element: <GuideProfile />,
  },
  {
    path: "/guide/tours",
    element: <GuideTours />,
  },
  {
    path: "/guide/bookings",
    element: <GuideBookings />,
  },

  // Admin workspace
  {
    path: "/admin",
    element: <AdminHome />,
    children: [
      {
        index: true,
        element: <AdminDashboard />,
      },
      {
        path: "users",
        element: <User />,
      },
      {
        path: "tourists",
        element: <Tourist />,
      },
      {
        path: "guides",
        element: <Guide />,
      },
      {
        path: "hotels",
        element: <Hotel />,
      },
      {
        path: "bookings",
        element: <Booking />,
      },
      {
        path: "tour-packages",
        element: <TourPackage />,
      },
      {
        path: "payments",
        element: <Payment />,
      },
      {
        path: "reviews",
        element: <Review />,
      },
      {
        path: "destinations",
        element: <Destination />,
      },
    ],
  },

  // Unknown routes
  {
    path: "*",
    element: <Navigate to="/" replace />,
  },
]);

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <LoggedInUserProvider>
      <RouterProvider router={projectRoutes} />

      <ToastContainer
        position="top-right"
        autoClose={2000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
        transition={Bounce}
      />
    </LoggedInUserProvider>
  </React.StrictMode>
);