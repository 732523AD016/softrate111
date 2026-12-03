import { BrowserRouter, Navigate, Route, Routes, useLocation, useParams } from "react-router-dom";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Analytics from "./components/Analytics";
import AdminLayout from "./components/AdminLayout";
import ProtectedRoute from "./components/ProtectedRoute";

import Home from "./pages/Home";
import BlogList from "./pages/BlogList";
import BlogDetails from "./pages/BlogDetails";
import CategoryPage from "./pages/CategoryPage";
import TagPage from "./pages/TagPage";
import Register from "./pages/Register";
import Login from "./pages/Login";
import CreateBlog from "./pages/CreateBlog";
import EditBlog from "./pages/EditBlog";
import Profile from "./pages/Profile";
import MyBlogs from "./pages/MyBlogs";
import AdminDashboard from "./pages/AdminDashboard";
import AdminPosts from "./pages/AdminPosts";
import AdminCategories from "./pages/AdminCategories";
import AdminTags from "./pages/AdminTags";
import AdminUsers from "./pages/AdminUsers";
import AdminSettings from "./pages/AdminSettings";
import About from "./pages/About";
import Contact from "./pages/Contact";
import AdminAuthors from "./pages/AdminAuthors";
import AdminMessages from "./pages/AdminMessages";
import NotFound from "./pages/NotFound";
import Seo from "./components/Seo";

const STAFF = ["admin", "editor"];

function OldLinkRedirect() {
    const { id } = useParams();

    if (/^[a-f\d]{24}$/i.test(id)) {
        return <Navigate to={`/blog/${id}`} replace />;
    }

    return <NotFound />;
}

function AppLayout() {
    const location = useLocation();
    const isAdminPage = location.pathname.startsWith("/admin");

    return (
        <>
            <Analytics />

            {!isAdminPage && <Navbar />}

            <main>
                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/blogs" element={<BlogList />} />
                    <Route path="/blog/:slug" element={<BlogDetails />} />
                    <Route path="/category/:slug" element={<CategoryPage />} />
                    <Route path="/tag/:slug" element={<TagPage />} />
                    <Route path="/about" element={<About />} />
                    <Route path="/contact" element={<Contact />} />
                    <Route path="/login" element={<><Seo title="Login" noIndex /><Login /></>} />
                    <Route path="/register" element={<><Seo title="Register" noIndex /><Register /></>} />

                    <Route
                        path="/create-blog"
                        element={<ProtectedRoute><CreateBlog /></ProtectedRoute>}
                    />
                    <Route
                        path="/edit-blog/:id"
                        element={<ProtectedRoute><EditBlog /></ProtectedRoute>}
                    />
                    <Route
                        path="/my-blogs"
                        element={<ProtectedRoute><MyBlogs /></ProtectedRoute>}
                    />
                    <Route
                        path="/profile"
                        element={<ProtectedRoute roles={STAFF}><Profile /></ProtectedRoute>}
                    />

                    <Route
                        path="/admin"
                        element={<ProtectedRoute roles={STAFF}><AdminLayout /></ProtectedRoute>}
                    >
                        <Route index element={<Navigate to="dashboard" replace />} />
                        <Route path="dashboard" element={<AdminDashboard />} />
                        <Route path="posts" element={<AdminPosts />} />
                        <Route path="categories" element={<AdminCategories />} />
                        <Route path="tags" element={<AdminTags />} />
                        <Route
                            path="users"
                            element={<ProtectedRoute roles={["admin"]}><AdminUsers /></ProtectedRoute>}
                        />
                        <Route
                            path="authors"
                            element={<ProtectedRoute roles={["admin"]}><AdminAuthors /></ProtectedRoute>}
                        />
                        <Route
                            path="messages"
                            element={<ProtectedRoute roles={["admin"]}><AdminMessages /></ProtectedRoute>}
                        />
                        <Route
                            path="settings"
                            element={<ProtectedRoute roles={["admin"]}><AdminSettings /></ProtectedRoute>}
                        />
                    </Route>

                    <Route path="/:id" element={<OldLinkRedirect />} />
                    <Route path="*" element={<NotFound />} />
                </Routes>
            </main>

            {!isAdminPage && <Footer />}
        </>
    );
}

function App() {
    return (
        <BrowserRouter>
            <AppLayout />
        </BrowserRouter>
    );
}

export default App;
