import React, { useContext } from "react";
import PropTypes from "prop-types";
import "./App.css";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import { AuthProvider, AuthContext } from "./contexts/AuthContext";
import { ItemsProvider } from "./contexts/ItemsProvider";
import { ModalsProvider } from "./contexts/ModalsProvider";
import Navbar from "./components/Navbar";
import { SignUpModal } from "./components/Modal";
import HomePage from "./pages/Home";
import AdminPage from "./pages/Admin";
import Footer from "./components/Footer";

function App() {

  const Providers = ({ children }) => {
    return (
      <AuthProvider>
        <ItemsProvider>
          <ModalsProvider>{children}</ModalsProvider>
        </ItemsProvider>
      </AuthProvider>
    );
  };

  function ProtectedRoute({ children }) {
    const { user, loading } = useContext(AuthContext);
    if (loading) return <div>Loading...</div>;
    // Simple admin check for now, can be improved
    const isAdmin = user && user.email === 'admin@example.com';
    return isAdmin ? children : <Navigate to={import.meta.env.BASE_URL} />;
  }

  const AppContent = () => {
    const { user } = useContext(AuthContext);
    const isAdmin = user && user.email === 'admin@example.com';

    return (
      <Router>
        <Navbar admin={isAdmin} />
        <SignUpModal />
        <Routes>
          <Route path={import.meta.env.BASE_URL} Component={HomePage} />
          <Route
            exact
            path={import.meta.env.BASE_URL + "admin"}
            element={
              <ProtectedRoute>
                <AdminPage />
              </ProtectedRoute>
            }
          />
        </Routes>
        <Footer />
      </Router>
    );
  };

  return (
    <Providers>
      <AppContent />
    </Providers>
  );
}

App.propTypes = {
  children: PropTypes.arrayOf(PropTypes.element),
  condition: PropTypes.bool
}

export default App;
