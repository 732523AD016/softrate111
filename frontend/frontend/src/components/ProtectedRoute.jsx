import { Navigate, useLocation } from "react-router-dom";
import { getUser } from "../utils/helpers";

function ProtectedRoute({ roles = [], children }) {
    const location = useLocation();
    const user = getUser();

    if (!user) {
        return <Navigate to="/login" replace state={{ from: location }} />;
    }

    if (roles.length > 0 && !roles.includes(user.role)) {
        return <Navigate to="/" replace />;
    }

    return children;
}

export default ProtectedRoute;
