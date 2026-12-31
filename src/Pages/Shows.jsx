import MovieCard from "../components/MovieCard";
import { useEffect, useRef, useState } from "react";
import axios from "axios";
import ScrollBtn from "../components/ScrollBtn";
import { useLocation } from "react-router-dom";
import TvShowsDetails from "../components/TvShowsDetails";
import TvHero from "../components/TvHero";
import TvViewAll from "../components/TvViewAll";
import Footer from "../components/Footer";

const Shows = ({
  addToWatchList,
  removeToWatchList,
  watchlist,
  showAddToast,
  showRemoveToast,
}) => {
  const apiKey = import.meta.env.VITE_TMDB_API_KEY;
  const [shows, setShows] = useState([]);
  const [topRated, setTopRated] = useState([]);
  const [marvelShows, setMarvelShows] = useState([]);
  const [trendingShows, setTrendingShows] = useState([]);
  const [selectedShowId, setSelectedShowId] = useState(null);
  const [selectedTopRatedShowId, setSelectedTopRatedShowId] = useState(null);
  const [selectedMarvelShowId, setSelectedMarvelShowId] = useState(null);
  const [selectedTrendingShowId, setSelectedTrendingShowId] = useState(null);
  const [tvView, setTvView] = useState(null);
  const popularShowsRef = useRef(null);
  const nowPlayingRef = useRef(null);
  const topRatedRef = useRef(null);
  const marvelShowsRef = useRef(null);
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
    const getShows = async () => {
      try {
        const response = await axios.get(
          `https://api.themoviedb.org/3/tv/popular?api_key=${apiKey}&language=en-US&page=1`,
        );

        setShows(response.data.results);
      } catch (error) {
        console.log(error);
      }
    };

    const getTrendingShows = async () => {
      try {
        const response = await axios.get(
          `https://api.themoviedb.org/3/tv/on_the_air?api_key=${apiKey}&language=en-US&page=1`,
        );
        setTrendingShows(response.data.results);
      } catch (error) {
        console.log(error);
      }
    };

    const getTopRated = async () => {
      try {
        const response = await axios.get(
          `https://api.themoviedb.org/3/tv/top_rated?api_key=${apiKey}&language=en-US&page=1`,
        );

        setTopRated(response.data.results);
      } catch (error) {
        console.log(error);
      }
    };

    const getMarvelShows = async () => {
      try {
        const response = await axios.get(
          `https://api.themoviedb.org/3/discover/tv?api_key=${apiKey}&language=en-US&page=1&with_companies=420|7505`,
        );

        setMarvelShows(response.data.results);
      } catch (error) {
        console.log(error);
      }
    };

    getShows();
    getMarvelShows();
    getTopRated();
    getTrendingShows();
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const movieId = Number(params.get("tv"));
    if (Number.isInteger(movieId) && movieId > 0) {
      setSelectedShowId(movieId);
    }
  }, []);

  return (
    <div className="min-h-screen w-full bg-black text-white">
      {tvView && (
        <TvViewAll
          tvView={tvView}
          onClose={() => setTvView(null)}
          addToWatchList={addToWatchList}
          removeToWatchList={removeToWatchList}
          watchlist={watchlist}
          showAddToast={showAddToast}
          showRemoveToast={showRemoveToast}
        />
      )}
      <TvHero
        onSelectMovie={setSelectedShowId}
        addToWatchList={addToWatchList}
        removeToWatchList={removeToWatchList}
        watchlist={watchlist}
        showAddToast={showAddToast}
        showRemoveToast={showRemoveToast}
      />
      <section className="ml-18 md:ml-30 md:mr-10 pt-8 pb-10">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl md:text-4xl font-bold mb-2">Popular Shows</h2>
          <ScrollBtn movieContainerRef={popularShowsRef} />
        </div>
        <div className="h-1 w-45 md:w-70 rounded-full bg-blue-600 md:mb-8"></div>
        <div
          ref={popularShowsRef}
          className="flex gap-4 overflow-x-auto overflow-y-auto scroll-smooth p-4 scrollbar-none"
        >
          {shows.map((tv) => (
            <MovieCard
              key={tv.id}
              onClick={() => setSelectedShowId(tv.id)}
              movie={tv}
            />
          ))}
          <button
            onClick={() => setTvView("Popular Shows")}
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
        <div className="h-1 w-35 md:w-70 rounded-full bg-blue-600 md:mb-8"></div>
        <div
          ref={nowPlayingRef}
          className="flex gap-4 overflow-x-auto overflow-y-auto scroll-smooth p-4 scrollbar-none"
        >
          {trendingShows.map((tv) => (
            <MovieCard
              key={tv.id}
              onClick={() => setSelectedTrendingShowId(tv.id)}
              movie={tv}
            />
          ))}
          <button
            onClick={() => setTvView("Now Playing")}
            className="cursor-pointer whitespace-nowrap px-4 py-2 bg-[#222] rounded text-xl"
          >
            View more
          </button>
        </div>
      </section>
      <section className="ml-18 md:ml-30 md:mr-10 pt-8 pb-10">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl md:text-4xl font-bold mb-2">MCU Shows</h2>
          <ScrollBtn movieContainerRef={marvelShowsRef} />
        </div>
        <div className="h-1 w-35 md:w-70 rounded-full bg-blue-600 md:mb-8"></div>
        <div
          ref={marvelShowsRef}
          className="flex gap-4 overflow-x-auto overflow-y-auto scroll-smooth p-4 scrollbar-none"
        >
          {marvelShows.map((tv) => (
            <MovieCard
              key={tv.id}
              onClick={() => setSelectedMarvelShowId(tv.id)}
              movie={tv}
            />
          ))}
          <button
            onClick={() => setTvView("MCU Shows")}
            className="cursor-pointer whitespace-nowrap px-4 py-2 bg-[#222] rounded text-xl"
          >
            View more
          </button>
        </div>
      </section>
      <section className="ml-18 md:ml-30 md:mr-10 pt-8 pb-10">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl md:text-4xl font-bold mb-2">
            Top Rated Shows
          </h2>
          <ScrollBtn movieContainerRef={topRatedRef} />
        </div>
        <div className="h-1 w-50 md:w-70 rounded-full bg-blue-600 md:mb-8"></div>
        <div
          ref={topRatedRef}
          className="flex gap-4 overflow-x-auto overflow-y-auto scroll-smooth p-4 scrollbar-none"
        >
          {topRated.map((tv) => (
            <MovieCard
              key={tv.id}
              onClick={() => setSelectedTopRatedShowId(tv.id)}
              movie={tv}
            />
          ))}
          <button
            onClick={() => setTvView("Top Rated Shows")}
            className="cursor-pointer whitespace-nowrap px-4 py-2 bg-[#222] rounded text-xl"
          >
            View more
          </button>
        </div>
      </section>
      <Footer />
      <TvShowsDetails
        selectedTvShowId={
          selectedShowId ||
          selectedTrendingShowId ||
          selectedTopRatedShowId ||
          selectedMarvelShowId
        }
        addToWatchList={addToWatchList}
        removeToWatchList={removeToWatchList}
        watchlist={watchlist}
        setSelectedTvShowId={setSelectedShowId}
        showAddToast={showAddToast}
        showRemoveToast={showRemoveToast}
        onClose={() => {
          (setSelectedShowId(null),
            setSelectedTrendingShowId(null),
            setSelectedTopRatedShowId(null),
            setSelectedMarvelShowId(null));
        }}
      />
    </div>
  );
};

export default Shows;
