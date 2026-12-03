import { useMemo, useRef, useState } from "react";
import ReactQuill from "react-quill-new";
import "react-quill-new/dist/quill.snow.css";
import { apiRequest, checkImage } from "../utils/helpers";

function RichEditor({ value, onChange, onError }) {
    const quillRef = useRef(null);
    const fileInputRef = useRef(null);
    const [uploading, setUploading] = useState(false);

    const modules = useMemo(
        () => ({
            table: true,
            toolbar: {
                container: [
                    [{ header: [2, 3, false] }],
                    ["bold", "italic", "underline", "strike"],
                    [{ list: "ordered" }, { list: "bullet" }],
                    ["blockquote", "code-block"],
                    ["link", "image", "video"],
                    ["clean"]
                ],
                handlers: {
                    image: () => fileInputRef.current?.click()
                }
            }
        }),
        []
    );

    function getEditor() {
        return quillRef.current?.getEditor();
    }

    async function handleImageSelected(event) {
        const file = event.target.files[0];
        event.target.value = "";

        if (!file) return;

        const imageError = checkImage(file);
        if (imageError) return onError?.(imageError);

        const editor = getEditor();
        const position = editor.getSelection(true)?.index ?? editor.getLength();

        try {
            setUploading(true);

            const formData = new FormData();
            formData.append("image", file);

            const data = await apiRequest("/blogs/upload-image", {
                method: "POST",
                body: formData,
                auth: true
            });

            editor.insertEmbed(position, "image", data.url);
            editor.setSelection(position + 1, 0);
        } catch (error) {
            onError?.(error.message);
        } finally {
            setUploading(false);
        }
    }

    function insertTable() {
        getEditor().getModule("table").insertTable(3, 3);
    }

    return (
        <div className="rich-editor">
            <div className="content-toolbar">
                <span>{uploading ? "Uploading image..." : "Write your story"}</span>

                <button type="button" className="insert-image-btn" onClick={insertTable}>
                    Insert table
                </button>
            </div>

            <ReactQuill
                ref={quillRef}
                theme="snow"
                value={value}
                onChange={onChange}
                modules={modules}
                placeholder="Start writing your article here..."
            />

            <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                hidden
                onChange={handleImageSelected}
            />
        </div>
    );
}

export default RichEditor;
