import BookCard from "../components/BookCard";
import { useEffect, useState } from "react";
import BookCardSkeleton from "../components/BookCardSkeleton";

function ForYou() {
  const [apiBooks, setApiBooks] = useState([]);
  const [selectedBooks, setSelectedBooks] = useState(null);
  const [suggestedBooks, setSuggestedBooks] = useState([]);
  const [recommendedLoading, setRecommendedLoading] = useState(true);
  const [suggestedLoading, setSuggestedLoading] = useState(true);
  const [selectedLoading, setSelectedLoading] = useState(true);

  useEffect(() => {
    fetch(
      "https://us-central1-summaristt.cloudfunctions.net/getBooks?status=recommended",
    )
      .then((response) => response.json())
      .then((data) => setApiBooks(data))
      .catch((error) => console.error(error))
      .finally(() => setRecommendedLoading(false));

    fetch(
      "https://us-central1-summaristt.cloudfunctions.net/getBooks?status=selected",
    )
      .then((response) => response.json())
      .then((data) => {
        console.log("Selected book:", data);
        setSelectedBooks(data[0]);
      })
      .catch((error) => console.error(error))
      .finally(() => setSelectedLoading(false));

    fetch(
      "https://us-central1-summaristt.cloudfunctions.net/getBooks?status=suggested",
    )
      .then((response) => response.json())
      .then((data) => setSuggestedBooks(data))
      .catch((error) => console.error("Suggested books error:", error))
      .finally(() => setSuggestedLoading(false));
  }, []);

  return (
    <main>
      <h1>For You</h1>
      <section>
        <h2>Selected just for you</h2>
        {selectedLoading ? (
          <BookCardSkeleton />
        ) : (
          selectedBooks && (
            <BookCard
              id={selectedBooks.id}
              title={selectedBooks.title}
              author={selectedBooks.author}
              description={selectedBooks.bookDescription}
              image={selectedBooks.imageLink}
            />
          )
        )}
      </section>
      <section>
        <h2>Recommended Books</h2>
        <div className="books-list">
          {recommendedLoading ? (
            <>
              <BookCardSkeleton />
              <BookCardSkeleton />
              <BookCardSkeleton />
            </>
          ) : (
            apiBooks.map((book) => (
              <BookCard
                key={book.id}
                id={book.id}
                title={book.title}
                author={book.author}
                description={book.bookDescription}
                image={book.imageLink}
              />
            ))
          )}
        </div>
      </section>
      <section>
        <h2>Suggested Books</h2>
        <div className="books-list">
          {suggestedLoading ? (
            <>
              <BookCardSkeleton />
              <BookCardSkeleton />
              <BookCardSkeleton />
            </>
          ) : (
            suggestedBooks.map((book) => (
              <BookCard
                key={book.id}
                id={book.id}
                title={book.title}
                author={book.author}
                description={book.bookDescription}
                image={book.imageLink}
              />
            ))
          )}
        </div>
      </section>
    </main>
  );
}

export default ForYou;
