import { useParams } from "react-router";
import { useEffect, useState, useRef } from "react";

function Player() {
  const { id } = useParams();
  const [book, setBook] = useState(null);
  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);

  function togglePlayPause() {
    const audio = audioRef.current;

    if (!audio) return;

    if (audio.paused) {
      audio.play().catch((error) => {
        console.error("Audio playback failed:", error);
      });
    } else {
      audio.pause();
    }
  }

  function skipForward() {
    const audio = audioRef.current;
    if (!audio) return;

    audio.currentTime = Math.min(
      audio.currentTime + 10,
      audio.duration || audio.currentTime + 10,
    );
  }

  function skipBackward() {
    const audio = audioRef.current;
    if (!audio) return;

    audio.currentTime = Math.max(0, audio.currentTime - 10);
  }

  useEffect(() => {
    fetch(`https://us-central1-summaristt.cloudfunctions.net/getBook?id=${id}`)
      .then((response) => response.json())
      .then((data) => {
        setBook(data);
      })
      .catch((error) => {
        console.error("Player fetch failed:", error);
      });
  }, [id]);

  return (
    <main>
      {book ? (
        <>
        <h2>{book.title}</h2>
        <p style={{whiteSpace: "pre-line"}}>{book.summary}</p>
          {book.audioLink && (
            <div>
              <audio
                ref={audioRef}
                controls
                src={book.audioLink}
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
                onEnded={() => setIsPlaying(false)}
              />

              <button type="button" onClick={skipBackward}>
                -10s
              </button>

              <button type="button" onClick={togglePlayPause}>
                {isPlaying ? "Pause" : "Play"}
              </button>

              <button type="button" onClick={skipForward}>
                +10s
              </button>
            </div>
          )}
        </>
      ) : (
        <p>Loading book...</p>
      )}
    </main>
  );
}

export default Player;
