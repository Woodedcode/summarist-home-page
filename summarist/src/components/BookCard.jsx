function BookCard({title, author, description, image}) {


    return (
        <article className="book-card">
            <img src={image} alt={title} className="book-card__image"/>
            <h3>{title}</h3>
            <p>{author}</p>
            <p>{description}</p>
        </article>
    )
}

export default BookCard;