import BookCard from "../components/BookCard";
import { useEffect, useState } from "react";


const books = [
    {
        id: 1,
        title: "Atomic Habits",
        author: "James Clear",
        description: "Learn how small habits lead to big changes.",
        image: "https://covers.openlibrary.org/b/isbn/9780735211292-M.jpg"
    },
    {
        id: 2,
        title: "Deep Work",
        author: "Cal Newport",
        description: "Learn how to focus without distractions.",
        image: "https://covers.openlibrary.org/b/isbn/9781455586691-M.jpg"
    },
    {
        id: 3,
        title: "The Psychology of Money",
        author: "Morgan Housel",
        description: "Explore how behavior affects financial decisions.",
        image: "https://covers.openlibrary.org/b/isbn/9780857197689-M.jpg",
    },

]

function ForYou() {
    const [apiBooks, setApiBooks] = useState([])

    useEffect(() => {
    fetch("https://openlibrary.org/search.json?title=Atomic%20Habits&limit=1")
      .then((response) => response.json())
      .then((data) => {
        setApiBooks(data.docs)
      })
      .catch((error) => {
        console.error("Failed to fetch book:", error);
      });
  }, []);




  return (
    <main>
      <h1>For You</h1>
      <section>
        <h2>Selected just for you</h2>
        <p>Discover your next great read.</p>
        <p>API books loaded: {apiBooks.length}</p>
        {apiBooks.map((book) => (
            <p key={book.key}>{book.title}}</p>
        ))}
        <div className="books-list">
            {books.map((book) => (
            <BookCard
                key={book.id}
                title={book.title}
                author={book.author}
                description={book.description}
                image={book.image}
                />
        ))}
        </div>
      </section>
    </main>
  );
}

export default ForYou;
