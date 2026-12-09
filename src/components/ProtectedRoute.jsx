import React from 'react';
import { Navigate } from 'react-router-dom';
import { useData } from '../context/DataContext';

export default function ProtectedRoute({ allowedRole, children }) {
  const { currentUser } = useData();

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRole && currentUser.role !== allowedRole) {
    return <Navigate to={`/${currentUser.role}/dashboard`} replace />;
  }

  return children;
}
