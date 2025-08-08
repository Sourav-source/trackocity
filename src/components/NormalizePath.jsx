import { useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";

const NormalizePath = ({ children }) => {
    const navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        // Normalize path by removing trailing slashes
        const normalizedPath = location.pathname.replace(/\/+$/, '');

        // If the path is not normalized or there are query parameters or a fragment, normalize it
        if (location.pathname !== normalizedPath || location.search || location.hash) {
            navigate(normalizedPath, { replace: true });
        }
    }, [location.pathname, location.search, location.hash, navigate]);

    return children;
};

export default NormalizePath;
