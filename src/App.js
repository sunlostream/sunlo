import React from 'react';
import ErrorBoundary from './components/ErrorBoundary';
import MainPage from './components/Resso/MainPage';
import GoogleAd from './components/GoogleAd';
import { Routes, Route, Navigate } from 'react-router-dom';
import Splash from './components/Auth/Splash';
import Login from './components/Auth/Login';
import Signup from './components/Auth/Signup';

const App = () => {
  return (
    <ErrorBoundary>
      <GoogleAd />
      <Routes>
        <Route path="/" element={<Navigate to="/splash" replace />} />
        <Route path="/splash" element={<Splash />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/home" element={<MainPage />} />
      </Routes>
      <GoogleAd />
    </ErrorBoundary>
  );
};

export default App;
