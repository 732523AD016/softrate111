function getPageNumbers(page, totalPages) {
    const numbers = [];

    for (let number = 1; number <= totalPages; number++) {
        const isEdge = number === 1 || number === totalPages;
        const isNearCurrent = Math.abs(number - page) <= 1;

        if (isEdge || isNearCurrent) numbers.push(number);
    }

    return numbers;
}

function Pagination({ page, totalPages, onPageChange }) {
    if (!totalPages || totalPages <= 1) return null;

    const numbers = getPageNumbers(page, totalPages);

    return (
        <nav className="pagination" aria-label="Pagination">
            <button
                type="button"
                disabled={page <= 1}
                onClick={() => onPageChange(page - 1)}
            >
                Previous
            </button>

            {numbers.map((number, index) => (
                <span key={number}>
                    {index > 0 && number - numbers[index - 1] > 1 && (
                        <span className="pagination-gap">…</span>
                    )}
                    <button
                        type="button"
                        className={number === page ? "active" : ""}
                        onClick={() => onPageChange(number)}
                    >
                        {number}
                    </button>
                </span>
            ))}

            <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => onPageChange(page + 1)}
            >
                Next
            </button>
        </nav>
    );
}

export default Pagination;
