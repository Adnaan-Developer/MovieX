import { useEffect, useState } from "react";
import MovieCard from "./MovieCard";
import axios from "axios";
import { X } from "lucide-react";
import InfiniteScroll from "react-infinite-scroll-component";
import TvShowsDetails from "./TvShowsDetails";

const apiKey = import.meta.env.VITE_TMDB_API_KEY;

const TvViewAll = ({
  tvView,
  onClose,
  addToWatchList,
  removeToWatchList,
  showAddToast,
  showRemoveToast,
  watchlist,
}) => {
  const [tv, setTv] = useState([]);
  const [topRated, setTopRated] = useState([]);
  const [marvelTv, setMarvelTv] = useState([]);
  const [trendingTv, setTrendingTv] = useState([]);
  const [selectedTvShowId, setSelectedTvShowId] = useState(null);
  const [pageNumber, setPageNumber] = useState(2);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    setTv([]);
    setMarvelTv([]);
    setTopRated([]);
    setTrendingTv([]);
    setPageNumber(2);
    setTotalPages(1);
  }, [tvView]);

  useEffect(() => {
    if (!tvView) return;

    if (tvView === "Popular Shows") {
      const getMovies = async () => {
        try {
          const response = await axios.get(
            `https://api.themoviedb.org/3/tv/popular?api_key=${apiKey}&language=en-US&page=${pageNumber}`,
          );

          setTv((prev) => {
            const existingIds = new Set(prev.map((m) => m.id));
            const uniqueMovies = response.data.results.filter(
              (m) => !existingIds.has(m.id),
            );
            return [...prev, ...uniqueMovies];
          });
          setTotalPages(response.data.total_pages);
          console.log(tv);
        } catch (error) {
          console.log(error);
        }
      };
      getMovies();
    } else if (tvView === "Now Playing") {
      const getTrendingMovies = async () => {
        try {
          const response = await axios.get(
            `https://api.themoviedb.org/3/tv/on_the_air?api_key=${apiKey}&language=en-US&page=${pageNumber}`,
          );

          setTrendingTv((prev) => {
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
    } else if (tvView === "Top Rated Shows") {
      const getTopRated = async () => {
        try {
          const response = await axios.get(
            `https://api.themoviedb.org/3/tv/top_rated?api_key=${apiKey}&language=en-US&page=${pageNumber}`,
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
    } else if (tvView === "MCU Shows") {
      const getMarvelMovies = async () => {
        try {
          const response = await axios.get(
            `https://api.themoviedb.org/3/discover/tv?api_key=${apiKey}&language=en-US&page=${pageNumber}&with_companies=420|7505`,
          );

          setMarvelTv((prev) => {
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
  }, [tvView, pageNumber]);

  const fetchMoreData = () => {
    setTimeout(() => {
      setPageNumber((prev) => prev + 1);
    }, 2000);
  };

  const tvAll =
    [tv, trendingTv, marvelTv, topRated].find(
      (item) => Array.isArray(item) && item.length > 0,
    ) || [];

  if (!tvView) return null;
  return (
    <div
      id="viewAllScroll"
      className="ml-18 fixed inset-0 z-50 overflow-y-auto bg-black"
    >
      <div className="py-4 bg-black/60 flex justify-between px-4 md:px-6 items-center top-0 z-40 sticky md:backdrop-blur-2xl">
        <h1 className="text-3xl font-bold">{tvView}</h1>
        <button className="cursor-pointer bg-[#222] rounded" onClick={onClose}>
          <X size={32} />
        </button>
      </div>
      <InfiniteScroll
        scrollableTarget="viewAllScroll"
        dataLength={tvAll.length}
        next={fetchMoreData}
        hasMore={pageNumber < totalPages}
        loader={
          <h4 className="text-2xl md:text-3xl py-4 flex justify-center items-center">
            Loading...
          </h4>
        }
      >
        <div className="flex gap-4 flex-wrap py-4">
          {tvAll?.map((tv) => (
            <MovieCard
              key={tv?.id}
              onClick={() => setSelectedTvShowId(tv.id)}
              movie={tv}
            />
          ))}
        </div>
      </InfiniteScroll>
      <TvShowsDetails
        selectedTvShowId={selectedTvShowId}
        setSelectedTvShowId={setSelectedTvShowId}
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

export default TvViewAll;
