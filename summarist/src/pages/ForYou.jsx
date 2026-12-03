import BookCard from "../components/BookCard";
import { useEffect, useState } from "react";

function ForYou() {
  const [apiBooks, setApiBooks] = useState([]);
  const [selectedBooks, setSelectedBooks] = useState(null);

  useEffect(() => {
    fetch(
      "https://us-central1-summaristt.cloudfunctions.net/getBooks?status=selected",
    )
      .then((response) => response.json())
      .then((data) => {
        setSelectedBook(data);
      })
      .catch((error) => {
        console.error("Failed to fetch selected book:", error);
      });
  }, []);

  return (
    <main>
      <h1>For You</h1>
      <section>
        <h2>Selected just for you</h2>
        {selectedBooks && (
          <BookCard
            title={selectedBook.title}
            author={selectedBook.author}
            description={selectedBook.bookDescription}
            image={selectedBook.imageLink}
          />
        )}
      </section>
    </main>
  );
}

export default ForYou;
