import axios from "axios";
import { Search } from "lucide-react";
import { useEffect, useState } from "react";
import MovieCard from "../components/MovieCard";
import MovieDetails from "../components/MovieDetails";
import TvShowsDetails from "../components/TvShowsDetails";
import Footer from "../components/Footer";

const apiKey = import.meta.env.VITE_TMDB_API_KEY;

const SearchPage = ({
  addToWatchList,
  removeToWatchList,
  watchlist,
  showAddToast,
  showRemoveToast,
}) => {
  const [searchResult, setSearchResult] = useState([]);
  const [searchText, setSearchText] = useState("");
  const [selectedMovieId, setSelectedMovieId] = useState(null);
  const [selectedTvShowId, setSelectedTvShowId] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [searchError, setSearchError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    const query = searchText.trim();

    setIsLoading(true);
    setSearchError("");
    const getMovies = async () => {
      try {
        const endpoint = query ? "/search/multi" : "/movie/popular";
        const params = {
          api_key: apiKey,
          language: "en-US",
          page: 1,
        };

        if (query) {
          params.query = query;
        }

        const { data } = await axios.get(
          `https://api.themoviedb.org/3${endpoint}`,
          { params, signal: controller.signal },
        );

        const results = query
          ? data.results.filter(
              (item) => item.media_type === "tv" || item.media_type === "movie",
            )
          : data.results.map((movie) => ({
              ...movie,
              media_type: "movie",
            }));
        setSearchResult(results);
      } catch (error) {
        if (controller.signal.aborted || axios.isCancel(error)) {
          return;
        }
        setSearchError("Unable to load search results.");
        setSearchResult([]);
        console.error(error);
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    const timer = setTimeout(getMovies, query ? 400 : 0);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [searchText]);

  return (
    <div className="ml-20 py-4">
      <div className="bg-[#171720] rounded-lg text-white text-2xl flex items-center px-4 md:px-6 md:mx-2 mr-2">
        <Search size={32} />
        <input
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          placeholder="Movies, shows and more"
          className="[&::-webkit-search-cancel-button]:brightness-0 [&::-webkit-search-cancel-button]:invert px-4 font-semibold text-gray-100 outline-none w-full h-18 caret-blue-600"
          type="search"
        />
      </div>
      <h1 className="font-semibold text-xl md:text-3xl py-4 wrap-break-word">
        {searchText.trim()
          ? `You Searched "${searchText}"`
          : "Popular Searches"}
      </h1>

      {isLoading ? (
        <p className="text-gray-300 text-2xl px-10 py-6 flex flex-col justify-center items-center">
          Loading...
        </p>
      ) : searchError ? (
        <p className="text-gray-500 px-10 py-6">{searchError}</p>
      ) : (
        <div>
          {searchResult.length === 0 ? (
            <div className="items-center flex text-xl md:text-2xl justify-center flex-col">
              <img src="/notFound.svg" alt="" />
              <h1 className="font-bold text-gray-300 wrap-anywhere">
                Couldn't find "{searchText}"
              </h1>
              <p className="text-gray-500 font-semibold">
                Try searching for something else or try with a different
                spelling
              </p>
            </div>
          ) : (
            <div className="flex gap-4 py-4 flex-wrap">
              {searchResult.map((movie) => {
                const mediaType = movie.media_type;
                return (
                  <MovieCard
                    key={movie.id}
                    movie={movie}
                    onClick={() => {
                      if (mediaType === "movie") {
                        setSelectedMovieId(movie.id);
                        setSelectedTvShowId(null);
                      } else if (mediaType === "tv") {
                        setSelectedTvShowId(movie.id);
                        setSelectedMovieId(null);
                      }
                    }}
                  />
                );
              })}
            </div>
          )}
        </div>
      )}
      <Footer />
      <MovieDetails
        setSelectedMovieId={setSelectedMovieId}
        selectedMovieId={selectedMovieId}
        onClose={() => setSelectedMovieId(null)}
        addToWatchList={addToWatchList}
        removeToWatchList={removeToWatchList}
        watchlist={watchlist}
        showAddToast={showAddToast}
        showRemoveToast={showRemoveToast}
      />
      <TvShowsDetails
        setSelectedTvShowId={setSelectedTvShowId}
        selectedTvShowId={selectedTvShowId}
        onClose={() => setSelectedTvShowId(null)}
        addToWatchList={addToWatchList}
        removeToWatchList={removeToWatchList}
        watchlist={watchlist}
        showAddToast={showAddToast}
        showRemoveToast={showRemoveToast}
      />
    </div>
  );
};

export default SearchPage;
