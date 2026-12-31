import { useEffect, useState } from "react";
import MovieDetails from "./MovieDetails";
import MovieCard from "./MovieCard";
import axios from "axios";
import { X } from "lucide-react";
import InfiniteScroll from "react-infinite-scroll-component";

const apiKey = import.meta.env.VITE_TMDB_API_KEY;

const ViewAll = ({
  view,
  onClose,
  addToWatchList,
  removeToWatchList,
  showAddToast,
  showRemoveToast,
  watchlist,
}) => {
  const [movies, setMovies] = useState([]);
  const [topRated, setTopRated] = useState([]);
  const [marvelMovies, setMarvelMovies] = useState([]);
  const [trendingMovies, setTrendingMovies] = useState([]);
  const [selectedMovieId, setSelectedMovieId] = useState(null);
  const [pageNumber, setPageNumber] = useState(2);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    setMovies([]);
    setMarvelMovies([]);
    setTopRated([]);
    setTrendingMovies([]);
    setPageNumber(2);
    setTotalPages(1);
  }, [view]);

  useEffect(() => {
    if (!view) return;

    if (view === "Popular movies") {
      const getMovies = async () => {
        try {
          const response = await axios.get(
            `https://api.themoviedb.org/3/movie/popular?api_key=${apiKey}&language=en-US&page=${pageNumber}`,
          );

          setMovies((prev) => {
            const existingIds = new Set(prev.map((m) => m.id));
            const uniqueMovies = response.data.results.filter(
              (m) => !existingIds.has(m.id),
            );
            return [...prev, ...uniqueMovies];
          });
          setTotalPages(response.data.total_pages);
          console.log(movies);
        } catch (error) {
          console.log(error);
        }
      };
      getMovies();
    } else if (view === "Now Playing") {
      const getTrendingMovies = async () => {
        try {
          const response = await axios.get(
            `https://api.themoviedb.org/3/movie/now_playing?api_key=${apiKey}&language=en-US&page=${pageNumber}`,
          );

          setTrendingMovies((prev) => {
            const existingIds = new Set(prev.map((m) => m.id));
            const uniqueMovies = response.data.results.filter(
              (m) => !existingIds.has(m.id),
            );
            return [...prev, ...uniqueMovies];
          });
          setTotalPages(response.data.total_pages);
        } catch (error) {
          console.log(error);
        }
      };
      getTrendingMovies();
    } else if (view === "Top Rated Movies") {
      const getTopRated = async () => {
        try {
          const response = await axios.get(
            `https://api.themoviedb.org/3/movie/top_rated?api_key=${apiKey}&language=en-US&page=${pageNumber}`,
          );

          setTopRated((prev) => {
            const existingIds = new Set(prev.map((m) => m.id));
            const uniqueMovies = response.data.results.filter(
              (m) => !existingIds.has(m.id),
            );
            return [...prev, ...uniqueMovies];
          });
          setTotalPages(response.data.total_pages);
        } catch (error) {
          console.log(error);
        }
      };
      getTopRated();
    } else if (view === "MCU Movies") {
      const getMarvelMovies = async () => {
        try {
          const response = await axios.get(
            `https://api.themoviedb.org/3/discover/movie?api_key=${apiKey}&language=en-US&page=${pageNumber}&with_companies=420|7505`,
          );

          setMarvelMovies((prev) => {
            const existingIds = new Set(prev.map((m) => m.id));
            const uniqueMovies = response.data.results.filter(
              (m) => !existingIds.has(m.id),
            );
            return [...prev, ...uniqueMovies];
          });
          setTotalPages(response.data.total_pages);
        } catch (error) {
          console.log(error);
        }
      };
      getMarvelMovies();
    }
  }, [view, pageNumber]);

  const fetchMoreData = () => {
    setTimeout(() => {
      setPageNumber((prev) => prev + 1);
    }, 2000);
  };

  const movieAll =
    [movies, trendingMovies, marvelMovies, topRated].find(
      (item) => Array.isArray(item) && item.length > 0,
    ) || [];

  if (!view) return null;
  return (
    <div
      id="viewAllScroll"
      className="ml-18 fixed inset-0 z-60 overflow-y-auto bg-black"
    >
      <div className="py-4 bg-black/60 flex justify-between px-6 items-center top-0 z-40 sticky md:backdrop-blur-2xl">
        <h1 className="text-3xl font-bold">{view}</h1>
        <button className="cursor-pointer bg-[#222] rounded" onClick={onClose}>
          <X size={32} />
        </button>
      </div>
      <InfiniteScroll
        scrollableTarget="viewAllScroll"
        dataLength={movieAll.length}
        next={fetchMoreData}
        hasMore={pageNumber < totalPages}
        loader={
          <h4 className="text-2xl md:text-3xl py-4 flex justify-center items-center">
            Loading...
          </h4>
        }
      >
        <div className="flex gap-4 flex-wrap py-4">
          {movieAll?.map((movie) => (
            <MovieCard
              key={movie?.id}
              onClick={() => setSelectedMovieId(movie.id)}
              movie={movie}
            />
          ))}
        </div>
      </InfiniteScroll>
      <MovieDetails
        selectedMovieId={selectedMovieId}
        setSelectedMovieId={setSelectedMovieId}
        onClose={() => setSelectedMovieId(null)}
        addToWatchList={addToWatchList}
        removeToWatchList={removeToWatchList}
        watchlist={watchlist}
        showAddToast={showAddToast}
        showRemoveToast={showRemoveToast}
      />
    </div>
  );
};

export default ViewAll;
