import { useParams } from "react-router-dom";
import PostForm from "../components/PostForm";

function EditBlog() {
    const { id } = useParams();

    return <PostForm key={id} postId={id} />;
}

export default EditBlog;
