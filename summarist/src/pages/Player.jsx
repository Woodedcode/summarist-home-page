import { useParams, Navigate } from "react-router";
import { useEffect, useState, useRef } from "react";

function formatTime(seconds) {
  const totalSeconds = Number.isFinite(seconds) ? Math.floor(seconds) : 0;
  const minutes = Math.floor(totalSeconds / 60);
  const remainingSeconds = String(totalSeconds % 60).padStart(2, "0");

  return `${minutes}:${remainingSeconds}`;
}

function Player({ subscriptionStatus }) {
  const { id } = useParams();
  const [book, setBook] = useState(null);
  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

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

  if (book?.subscriptionRequired) {
    if (subscriptionStatus === "loading") {
      return <p>Checking subscription...</p>;
    }

    if (subscriptionStatus !== "active") {
      return <Navigate to="/choose-plan" replace />;
    }
  }

  return (
    <main>
      {book ? (
        <>
          <h2>{book.title}</h2>
          <p style={{ whiteSpace: "pre-line" }}>{book.summary}</p>
          {book.audioLink && (
            <div className="player__controls">
              <audio
                ref={audioRef}
                src={book.audioLink}
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
                onEnded={() => setIsPlaying(false)}
                onTimeUpdate={(event) => {
                  const audio = event.currentTarget;

                  setCurrentTime(audio.currentTime);

                  if (Number.isFinite(audio.duration) && audio.duration > 0) {
                    setDuration(audio.duration);
                  }
                }}
                onLoadedMetadata={() => setDuration(audioRef.current.duration)}
                onDurationChange={(event) => {
                  const length = event.currentTarget.duration;
                  if (Number.isFinite(length)) {
                    setDuration(length);
                  }
                }}
              />

              <div className="player__buttons">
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

              <input
                className="player__progress"
                type="range"
                min="0"
                max={duration || 0}
                value={currentTime}
                step="1"
                aria-label="Audio playback position"
                onChange={(event) => {
                  const newTime = Number(event.target.value);
                  audioRef.current.currentTime = newTime;
                  setCurrentTime(newTime);
                }}
              />
              <div className="player__time">
                <span>{formatTime(currentTime)}</span>
                <span>{formatTime(duration)}</span>
              </div>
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
