import { useParams } from "react-router";
import { useEffect, useState } from "react";

function BookDetails() {
  const { id } = useParams();
  const [book, setBook] = useState(null);

  useEffect(() => {
    fetch(`https://us-central1-summaristt.cloudfunctions.net/getBook?id=${id}`)
      .then((response) => response.json())
      .then((data) => setBook(data))
      .catch((error) => {
        console.error("Failed to fetch book details:", error);
      });
  }, [id]);

  return (
    <main className="book-details">
      <h1>Book Details</h1>
      <p>Book ID: {id}</p>
      {book ? (
        <div>
          <h2>{book.title}</h2>
          {book.aubTitle && <p>{book.subTitle}</p>}
          <p>
            Rating: {book.averageRating} /5 ({book.totalRating} ratings)
          </p>
          <p>Format: {book.type}</p>
          {book.subscriptionRequired && (
            <span>Premium</span>
          )}
          <p>{book.author}</p>
          <img
          src={book.imageLink}
          alt={book.title}
          className="book-details__image"
          />
          <p>{book.bookDescription}</p>
        </div>
      ) : (
        <p>Loading book...</p>
      )}
    </main>
  );
}

export default BookDetails;
