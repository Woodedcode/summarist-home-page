import BookCard from "../components/BookCard";
import { useEffect, useState } from "react";

function ForYou() {
  const [apiBooks, setApiBooks] = useState([]);
  const [selectedBooks, setSelectedBooks] = useState(null);
  const [suggestedBooks, setSuggestedBooks] = useState([]);

  useEffect(() => {
    fetch(
      "https://us-central1-summaristt.cloudfunctions.net/getBooks?status=recommended",
    )
      .then((response) => response.json())
      .then((data) => setApiBooks(data))
      .catch((error) => console.error(error));

    fetch(
      "https://us-central1-summaristt.cloudfunctions.net/getBooks?status=selected",
    )
      .then((response) => response.json())
      .then((data) => setSelectedBooks(data))
      .catch((error) => console.error(error));

    fetch(
      "https://us-central1-summaristt.cloudfunctions.net/getBooks?status=suggested",
    )
      .then((response) => response.json())
      .then((data) => setSuggestedBooks(data))
      .catch((error) => console.error("Suggested books error:", error));
  }, []);

  return (
    <main>
      <h1>For You</h1>
      <section>
        <h2>Selected just for you</h2>
        {selectedBooks && (
          <BookCard
            id={selectedBooks.id}
            title={selectedBooks.title}
            author={selectedBooks.author}
            description={selectedBooks.bookDescription}
            image={selectedBooks.imageLink}
          />
        )}
      </section>
      <section>
        <h2>Recommended Books</h2>
        <div className="books-list">
          {apiBooks.map((book) => (
            <BookCard
              id={book.id}
              key={book.id}
              title={book.title}
              author={book.author}
              description={book.bookDescription}
              image={book.imageLink}
            />
          ))}
        </div>
      </section>
      <section>
        <h2>Suggested Books</h2>
        <div className="books-list">
          {suggestedBooks.map((book) => (
            <BookCard
              id={book.id}
              key={book.id}
              title={book.title}
              author={book.author}
              description={book.bookDescription}
              image={book.imageLink}
            />
          ))}
        </div>
      </section>
    </main>
  );
}

export default ForYou;
