import React from 'react';
import { Navigate } from 'react-router-dom';

const ForgotUsername = () => {
  return <Navigate to="/forgot-password?mode=username" replace />;
};

export default ForgotUsername;
