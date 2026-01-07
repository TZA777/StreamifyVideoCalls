import React, { useState, useEffect } from "react";
import { Routes, Route, Navigate } from "react-router";
import { useQuery } from "@tanstack/react-query";

import toast, { Toaster } from "react-hot-toast";
//import axios from "axios";
import { axiosInstance } from "./lib/axios.jsx";
import PageLoader from "./components/PageLoader.jsx"; //page loader component
import useAuthUser from "./hooks/useAuthUser.js"; //custom hook to get userData

import HomePage from "./pages/HomePage.jsx";
import SignUpPage from "./pages/SignUpPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import OnboardingPage from "./pages/OnboardingPage.jsx";
import NotificationPage from "./pages/NotificationPage.jsx";
import CallPage from "./pages/CallPage.jsx";
import ChatPage from "./pages/ChatPage.jsx";

import Layouts from "./components/Layouts.jsx";
import { useThemeStore } from "./store/useThemeStore.jsx";

const App = () => {
  // //Axios
  // //react query---tanstack query
  // const { data, isLoading, error } = useQuery({
  //   queryKey: ["todos"],
  //   queryFn: async () => {
  //     // const res = await fetch("https://jsonplaceholder.typicode.com/todos");
  //     // const data = res.json();

  //     //using axios instead of fetch
  //     const res = await axios.get("https://jsonplaceholder.typicode.com/todos");
  //     return res.data;
  //   },
  // });

  // console.log({data});
  // console.log({isLoading});
  // console.log({error});

  //axios and tanStack keep the application really really clean-----linking with backend----as we use axios for various requests ---we create a lib folder and create axios instance and make use of the same
  // const {
  //   data: authData,
  //   isLoading,
  //   error,
  // } = useQuery({
  //   queryKey: ["authUser"],
  //   queryFn: async () => {
  //     const res = await axiosInstance.get("/auth/me"); //CORS error----=>in backend server import "cors" ----and app.use(cors());
  //     return res.data;
  //   },
  //   retry: false, //tan stack will retry only once----generally +3 times
  // });

  //const authUser = authData?.user; //why .user---because in authcontroller---user is sent in response

  //using custom hook
  const { isLoading, authUser } = useAuthUser();
  const { theme } = useThemeStore();

  const isAuthenticated = Boolean(authUser);
  const isOnboarded = authUser?.isOnboarded;

  if (isLoading) return <PageLoader />;
  return (
    <div className="min-h-screen" data-theme={theme}>
      {/* check toast */}
      {/* <button onClick={()=>{toast.error("hello world!")}}>create toast</button>  */}
      <Routes>
        <Route
          path="/"
          element={
            isAuthenticated && isOnboarded ? (
              <Layouts showSidebar={true}>
                <HomePage />
              </Layouts>
            ) : (
              <Navigate to={!isAuthenticated ? "/login" : "/onboarding"} />
            )
          }
        />
        <Route
          path="/signup"
          element={
            !isAuthenticated ? (
              <SignUpPage />
            ) : (
              <Navigate to={isOnboarded ? "/" : "/onboarding"} />
            )
          }
        />
        <Route
          path="/login"
          element={
            !isAuthenticated ? (
              <LoginPage />
            ) : (
              <Navigate to={isOnboarded ? "/" : "/onboarding"} />
            )
          }
        />
        <Route
          path="/onboarding"
          element={
            isAuthenticated ? (
              !isOnboarded ? (
                <OnboardingPage />
              ) : (
                <Navigate to="/" />
              )
            ) : (
              <Navigate to="/login" />
            )
          }
        />
        <Route
          path="/notifications"
          element={
            isAuthenticated && isOnboarded ? (
              <Layouts showSidebar={true}>
                <NotificationPage />
              </Layouts>
            ) : (
              <Navigate to={!isAuthenticated ? "/login" : "/onboarding"} />
            )
          }
        />
        <Route
          path="/call/:id"
          element={
            isAuthenticated && isOnboarded ? (
              <CallPage />
            ) : (
              <Navigate to={!isAuthenticated ? "/login" : "/onboarding"} />
            )
          }
        />
        <Route
          path="/chat/:id"
          element={
            isAuthenticated && isOnboarded ? (
              <ChatPage />
            ) : (
              <Navigate to={!isAuthenticated ? "/login" : "/onboarding"} />
            )
          }
        />
      </Routes>

      <Toaster />
    </div>
  );
};

export default App;

// <div className="bg-red-500 h-screen text-5xl">App</div> //tailwind check
//tailwind button component check
// <div className="h-screen" data-theme="nord">
//   <button className="btn">Button</button>
//   <button className="btn btn-neutral">Neutral</button>
//   <button className="btn btn-primary">Primary</button>
//   <button className="btn btn-secondary">Secondary</button>
//   <button className="btn btn-accent">Accent</button>
//   <button className="btn btn-ghost">Ghost</button>
//   <button className="btn btn-link">Link</button>
// </div>

//  WITHOUT USING tanstack query /react query-------------------------------------------------

//creating data,isLoading and error  variables-----using useState
// const [data, setData]   = useState([]);
//   const [isLoading, setIsLoading ] = useState(false);
//   const [error, setError ] = useState(null);

//using-----useEffect() and fetching simple data-----adjusting variables according to the same
//   useEffect(() => {
//     const getData = async () => {
//       setIsLoading(true);

//       try {
//         const data = await fetch("https://jsonplaceholder.typicode.com/todos"); //fetching fake data
//         const json = await data.json();
//         setData(json);
//       } catch (error) {
//         setError(error);
//       } finally {
//         setIsLoading(false);
//       }
//     };
//     getData();
//   }, []);

//   console.log({data});
//   console.log({isLoading});
//  console.log({error});

//----------------------------------------------------------------------------
