import { useState } from "react";
import MovieCard from "../components/MovieCard";
import { Heart } from "lucide-react";
import MovieDetails from "../components/MovieDetails";
import TvShowsDetails from "../components/TvShowsDetails";

const Watchlist = ({ watchlist, addToWatchList, removeToWatchList }) => {
  const [movieId, setMovieId] = useState(null);
  const [showId, setShowId] = useState(null);
  return (
    <div className="ml-20 ">
      <h1 className="text-5xl py-8 font-bold flex items-center gap-2">
        Watchlist <Heart size={40} />
      </h1>
      <div className="flex gap-4 flex-wrap">
        {watchlist?.length > 0 ? (
          watchlist.map((movie) => {
            const mediaType = movie.first_air_date ? "tv" : "movie";
            return (
              <MovieCard
                key={movie.id}
                movie={movie}
                onClick={() => {
                  if (mediaType === "movie") {
                    setMovieId(movie.id);
                    setShowId(null);
                  } else if (mediaType === "tv") {
                    setShowId(movie.id);
                    setMovieId(null);
                  }
                  console.log(movie)
                }}
              />
            );
          })
        ) : (
          <p className="text-gray-400 text-2xl">
            No Movies or Tv shows added in watchlist
          </p>
        )}
      </div>
      <MovieDetails
        addToWatchList={addToWatchList}
        removeToWatchList={removeToWatchList}
        setSelectedMovieId={setMovieId}
        selectedMovieId={movieId}
        onClose={() => setMovieId(null)}
      />
      <TvShowsDetails
        addToWatchList={addToWatchList}
        removeToWatchList={removeToWatchList}
        setSelectedTvShowId={setShowId}
        selectedTvShowId={showId}
        onClose={() => setShowId(null)}
      />
    </div>
  );
};

export default Watchlist;
