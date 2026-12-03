import { Link } from "react-router";

function BookCard({ id, title, author, description, image }) {
  return (
    <article className="book-card">
      <Link to={`/book/${id}`}>
        <img src={image} alt={title} className="book-card__image" />
        <h3>{title}</h3>
      </Link>

      <p>{author}</p>
      <p>{description}</p>
    </article>
  );
}

export default BookCard;
