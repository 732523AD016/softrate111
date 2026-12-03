function TableOfContents({ headings }) {
    if (!headings || headings.length === 0) return null;

    return (
        <nav className="details-toc" aria-label="Table of contents">
            <h3>In This Article</h3>

            <ul>
                {headings.map((heading) => (
                    <li key={heading.id} className={heading.level === 3 ? "toc-subheading" : ""}>
                        <a href={`#${heading.id}`}>{heading.title}</a>
                    </li>
                ))}
            </ul>
        </nav>
    );
}

export default TableOfContents;
