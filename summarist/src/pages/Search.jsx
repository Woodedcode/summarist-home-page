import { useState, useEffect } from "react";
import { Link } from "react-router";

function Search() {
  const [query, setQuery] = useState("");
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const searchTerm = query.trim();

    if (!searchTerm) {
      setBooks([]);
      setLoading(false);
      setError("");
      return;
    }

    const controller = new AbortController();
    setLoading(true);
    setError("");

    const timer = setTimeout(async () => {
      try {
        const response = await fetch(
          `https://us-central1-summaristt.cloudfunctions.net/getBooksByAuthorOrTitle?search=${encodeURIComponent(searchTerm)}`,
          { signal: controller.signal },
        );

        if (!response.ok) {
          throw new Error("Search request failed");
        }

        const data = await response.json();

        setBooks(
          Array.isArray(data)
            ? data
            : Array.isArray(data.books)
              ? data.books
              : [],
        );
      } catch (error) {
        if (error.name !== "AbortError") {
          console.error("Search failed:", error);
          setError("Unable to search books.");
          setBooks([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  return (
    <main className="search-page">
      <h1>Search Books</h1>

      <input
        type="search"
        placeholder="Search by title or author..."
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        className="search-page__input"
      />

      {loading && (
        <div className="search-page__skeletons" role="status">
          <p>Searching...</p>

          {[1, 2, 3].map((item) => (
            <div className="search-page__skeleton" key={item}>
              <div className="search-page__skeleton-cover" />

              <div className="search-page__skeleton-text">
                <div className="search-page__skeleton-line" />
                <div className="search-page__skeleton-line short" />
              </div>
            </div>
          ))}
        </div>
      )}
      {error && <p role="alert">{error}</p>}

      {!loading && !error && query.trim() && books.length === 0 && (
        <p>No books found.</p>
      )}

      {!loading && !error && (
  <div className="search-page__results">
    {books.map((book) => (
          <Link
            key={book.id}
            to={`/book/${book.id}`}
            className="search-page__book"
          >
            <img src={book.imageLink} alt={book.title} />
            <div>
              <h3>{book.title}</h3>
              <p>{book.author}</p>
            </div>
          </Link>
        ))}
  </div>
)}
    </main>
  );
}

export default Search;
