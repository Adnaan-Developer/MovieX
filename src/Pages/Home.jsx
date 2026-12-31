import Hero from "../components/Hero";
import MovieCard from "../components/MovieCard";
import { useEffect, useRef, useState } from "react";
import axios from "axios";
import MovieDetails from "../components/MovieDetails";
import ViewAll from "../components/ViewAll";
import ScrollBtn from "../components/ScrollBtn";
import { useLocation } from "react-router-dom";
import Footer from "../components/Footer";

const apiKey = import.meta.env.VITE_TMDB_API_KEY;

const Home = ({
  addToWatchList,
  removeToWatchList,
  watchlist,
  showAddToast,
  showRemoveToast,
}) => {
  const [movies, setMovies] = useState([]);
  const [topRated, setTopRated] = useState([]);
  const [marvelMovies, setMarvelMovies] = useState([]);
  const [trendingMovies, setTrendingMovies] = useState([]);
  const [selectedMovieId, setSelectedMovieId] = useState(null);
  const [selectedTopRatedMoviesId, setSelectedTopRatedMovieId] = useState(null);
  const [selectedMarvelMoviesId, setSelectedMarvelMoviesId] = useState(null);
  const [selectedTrendingMoviesId, setSelectedTrendingMovieId] = useState(null);
  const [view, setView] = useState(null);
  const popularMoviesRef = useRef(null);
  const nowPlayingRef = useRef(null);
  const topRatedRef = useRef(null);
  const marvelMoviesRef = useRef(null);
  const location = useLocation();

  useEffect(() => {
    if (!location.hash) return;

    const sectionId = location.hash.slice(1);
    document.getElementById(sectionId)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }, [location.pathname, location.hash]);

  useEffect(() => {
    const getMovies = async () => {
      try {
        const response = await axios.get(
          `https://api.themoviedb.org/3/movie/popular?api_key=${apiKey}&language=en-US&page=1`,
        );

        setMovies(response.data.results);
      } catch (error) {
        console.log(error);
      }
    };

    const getTrendingMovies = async () => {
      try {
        const response = await axios.get(
          `https://api.themoviedb.org/3/movie/now_playing?api_key=${apiKey}&language=en-US&page=1`,
        );

        setTrendingMovies(response.data.results);
      } catch (error) {
        console.log(error);
      }
    };

    const getTopRated = async () => {
      try {
        const response = await axios.get(
          `https://api.themoviedb.org/3/movie/top_rated?api_key=${apiKey}&language=en-US&page=1`,
        );

        setTopRated(response.data.results);
      } catch (error) {
        console.log(error);
      }
    };

    const getMarvelMovies = async () => {
      try {
        const response = await axios.get(
          `https://api.themoviedb.org/3/discover/movie?api_key=${apiKey}&language=en-US&page=1&with_companies=420|7505`,
        );

        setMarvelMovies(response.data.results);
      } catch (error) {
        console.log(error);
      }
    };

    getMovies();
    getMarvelMovies();
    getTopRated();
    getTrendingMovies();
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const movieId = Number(params.get("movie"));
    if (Number.isInteger(movieId) && movieId > 0) {
      setSelectedMovieId(movieId);
    }
  }, []);

  return (
    <div className="min-h-screen w-full bg-black text-white">
      {view && (
        <ViewAll
          view={view}
          onClose={() => setView(null)}
          addToWatchList={addToWatchList}
          removeToWatchList={removeToWatchList}
          watchlist={watchlist}
          showAddToast={showAddToast}
          showRemoveToast={showRemoveToast}
        />
      )}
      <Hero
        onSelectMovie={setSelectedMovieId}
        addToWatchList={addToWatchList}
        removeToWatchList={removeToWatchList}
        watchlist={watchlist}
        showAddToast={showAddToast}
        showRemoveToast={showRemoveToast}
      />
      <section className="ml-18 md:ml-30 md:mr-10 pt-8 pb-10">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl md:text-4xl font-bold mb-2">
            Popular Movies
          </h2>
          <ScrollBtn movieContainerRef={popularMoviesRef} />
        </div>
        <div className="h-1 w-45 md:w-70 rounded-full bg-blue-600 md:mb-8"></div>
        <div
          ref={popularMoviesRef}
          className="flex gap-4 overflow-x-auto overflow-y-auto scroll-smooth p-4 scrollbar-none"
        >
          {movies.map((movie) => (
            <MovieCard
              key={movie.id}
              onClick={() => setSelectedMovieId(movie.id)}
              movie={movie}
            />
          ))}
          <button
            onClick={() => setView("Popular movies")}
            className="cursor-pointer whitespace-nowrap px-4 py-2 bg-[#222] rounded text-xl"
          >
            View more
          </button>
        </div>
      </section>
      <section className="ml-18 md:ml-30 md:mr-10 pt-8 pb-10">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl md:text-4xl font-bold mb-2">Now Playing</h2>
          <ScrollBtn movieContainerRef={nowPlayingRef} />
        </div>
        <div className="h-1 w-40 md:w-70 rounded-full bg-blue-600 md:mb-8"></div>
        <div
          ref={nowPlayingRef}
          className="flex gap-4 overflow-x-auto overflow-y-auto scroll-smooth p-4 scrollbar-none"
        >
          {trendingMovies.map((movie) => (
            <MovieCard
              key={movie.id}
              onClick={() => setSelectedTrendingMovieId(movie.id)}
              movie={movie}
            />
          ))}
          <button
            onClick={() => setView("Now Playing")}
            className="cursor-pointer whitespace-nowrap px-4 py-2 bg-[#222] rounded text-xl"
          >
            View more
          </button>
        </div>
      </section>
      <section className="ml-18 md:ml-30 md:mr-10 pt-8 pb-10">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl md:text-4xl font-bold mb-2">MCU Movies</h2>
          <ScrollBtn movieContainerRef={marvelMoviesRef} />
        </div>
        <div className="h-1 w-40 md:w-70 rounded-full bg-blue-600 md:mb-8"></div>
        <div
          ref={marvelMoviesRef}
          className="flex gap-4 overflow-x-auto overflow-y-auto scroll-smooth p-4 scrollbar-none"
        >
          {marvelMovies.map((movie) => (
            <MovieCard
              key={movie.id}
              onClick={() => setSelectedMarvelMoviesId(movie.id)}
              movie={movie}
            />
          ))}
          <button
            onClick={() => setView("MCU Movies")}
            className="cursor-pointer whitespace-nowrap px-4 py-2 bg-[#222] rounded text-xl"
          >
            View more
          </button>
        </div>
      </section>
      <section className="ml-18 md:ml-30 md:mr-10 pt-8 pb-10">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl md:text-4xl font-bold mb-2">
            Top Rated Movies
          </h2>
          <ScrollBtn movieContainerRef={topRatedRef} />
        </div>
        <div className="h-1 w-50 md:w-70 rounded-full bg-blue-600 md:mb-8"></div>
        <div
          ref={topRatedRef}
          className="flex gap-4 overflow-x-auto overflow-y-auto scroll-smooth p-4 scrollbar-none"
        >
          {topRated.map((movie) => (
            <MovieCard
              key={movie.id}
              onClick={() => setSelectedTopRatedMovieId(movie.id)}
              movie={movie}
            />
          ))}
          <button
            onClick={() => setView("Top Rated Movies")}
            className="cursor-pointer whitespace-nowrap px-4 py-2 bg-[#222] rounded text-xl"
          >
            View more
          </button>
        </div>
      </section>
      <Footer />
      <MovieDetails
        selectedMovieId={
          selectedMovieId ||
          selectedTrendingMoviesId ||
          selectedTopRatedMoviesId ||
          selectedMarvelMoviesId
        }
        addToWatchList={addToWatchList}
        showAddToast={showAddToast}
        showRemoveToast={showRemoveToast}
        removeToWatchList={removeToWatchList}
        setSelectedMovieId={setSelectedMovieId}
        watchlist={watchlist}
        onClose={() => {
          (setSelectedMovieId(null),
            setSelectedTrendingMovieId(null),
            setSelectedTopRatedMovieId(null),
            setSelectedMarvelMoviesId(null));
        }}
      />
    </div>
  );
};

export default Home;
