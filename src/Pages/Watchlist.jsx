import { useEffect, useState } from "react";
import MovieCard from "../components/MovieCard";
import { Heart } from "lucide-react";
import MovieDetails from "../components/MovieDetails";
import TvShowsDetails from "../components/TvShowsDetails";
import Footer from "../components/Footer";

const Watchlist = ({
  watchlist,
  addToWatchList,
  removeToWatchList,
  showAddToast,
  showRemoveToast,
}) => {
  const [movieId, setMovieId] = useState(null);
  const [showId, setShowId] = useState(null);
  const [selectedFilter, setSelectedFilter] = useState("All");

  const filterWatchlist = watchlist.filter((item) => {
    const mediaType = item.first_air_date ? "tv" : "movie";
    if (selectedFilter === "Shows") return mediaType === "tv";
    if (selectedFilter === "Movies") return mediaType === "movie";
    return true;
  });

  const displayList =
    selectedFilter === "Recently Added"
      ? [...watchlist].reverse()
      : filterWatchlist;

  return (
    <div className="ml-20">
      <div className="md:flex md:justify-between md:items-center z-40 px-4 sticky top-0 bg-black/55 md:backdrop-blur-xl">
        <h1 className="text-3xl md:text-5xl py-4 font-bold flex items-center gap-2">
          Watchlist <Heart size={32} />
        </h1>
        <div>
          <select
            onChange={(e) => setSelectedFilter(e.target.value)}
            value={selectedFilter}
            className="hover:bg-[#333] bg-[#222] px-4 py-2 rounded-lg"
          >
            <option value="All">All</option>
            <option value="Shows">Shows</option>
            <option value="Movies">Movies</option>
            <option value="Recently Added">Recently Added</option>
          </select>
        </div>
      </div>
      <div className="flex gap-4 flex-wrap py-4">
        {displayList?.length > 0 ? (
          displayList.map((movie) => {
            const mediaType = movie.first_air_date ? "tv" : "movie";
            return (
              <MovieCard
                key={`${mediaType}-${movie.id}`}
                movie={movie}
                onClick={() => {
                  if (mediaType === "movie") {
                    setMovieId(movie.id);
                    setShowId(null);
                  } else if (mediaType === "tv") {
                    setShowId(movie.id);
                    setMovieId(null);
                  }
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
      <Footer />
      <MovieDetails
        addToWatchList={addToWatchList}
        removeToWatchList={removeToWatchList}
        setSelectedMovieId={setMovieId}
        selectedMovieId={movieId}
        onClose={() => setMovieId(null)}
        watchlist={watchlist}
        showAddToast={showAddToast}
        showRemoveToast={showRemoveToast}
      />
      <TvShowsDetails
        addToWatchList={addToWatchList}
        removeToWatchList={removeToWatchList}
        setSelectedTvShowId={setShowId}
        selectedTvShowId={showId}
        watchlist={watchlist}
        showAddToast={showAddToast}
        showRemoveToast={showRemoveToast}
        onClose={() => setShowId(null)}
      />
    </div>
  );
};

export default Watchlist;
