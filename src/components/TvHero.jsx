import axios from "axios";
import { useEffect, useState } from "react";
import { Play, Plus } from "lucide-react";

const TvHero = ({
  onSelectMovie,
  addToWatchList,
  removeToWatchList,
  watchlist,
  showAddToast,
  showRemoveToast,
}) => {
  const [shows, setShows] = useState(null);
  const [showLogo, setShowLogo] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);

  const apiKey = import.meta.env.VITE_TMDB_API_KEY;

  const featuredShows = shows?.slice(0, 10) || [];

  const tv = featuredShows[currentIndex] || null;

  useEffect(() => {
    const getData = async () => {
      try {
        const { data } = await axios.get(
          `https://api.themoviedb.org/3/tv/top_rated`,
          {
            params: {
              api_key: apiKey,
            },
          },
        );

        const featured = data.results.filter((tv) => tv?.backdrop_path);
        setShows(featured);
      } catch (error) {
        console.log(error);
      }
    };
    getData();
  }, []);

  const getShowLogo = async (showId) => {
    try {
      const { data } = await axios.get(
        `https://api.themoviedb.org/3/tv/${showId}/images`,
        {
          params: {
            api_key: apiKey,
            include_image_language: "en,null",
          },
        },
      );

      const logos = data.logos || [];

      const selectedLogo =
        logos.find((logo) => logo.iso_639_1 === "en") || logos[0];

      return selectedLogo
        ? `https://image.tmdb.org/t/p/original${selectedLogo.file_path}`
        : null;
    } catch (error) {
      console.log(error);
      return null;
    }
  };

  useEffect(() => {
    if (!tv?.id) return;

    setShowLogo(null);

    const fetchLogo = async () => {
      const logo = await getShowLogo(tv?.id);
      setShowLogo(logo);
    };

    fetchLogo();
  }, [tv?.id]);

  useEffect(() => {
    if (featuredShows.length === 0) return;

    const interval = setInterval(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % featuredShows.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [featuredShows.length]);

  if (!tv) {
    return (
      <div className="bg-black h-[75vh] overflow-hidden text-white">
        Loading...
      </div>
    );
  }

  const watchListItem = tv ? { ...tv, media_type: "tv" } : null;

  const isInWatchlist = watchlist?.some(
    (item) => item?.id === tv?.id && item?.media_type === "tv",
  );

  return (
    <div className="bg-black overflow-hidden text-white ">
      <div className="relative h-[75vh] min-h-190 overflow-hidden leading-6">
        <img
          key={tv.id}
          className="h-full w-full object-cover absolute inset-0"
          src={`https://image.tmdb.org/t/p/original${tv?.backdrop_path}`}
          alt={`${tv?.title}`}
        />
        <div className="absolute inset-0 pointer-events-none bg-linear-to-r from-black via-black/10 to-transparent"></div>
        <div className="absolute inset-0 pointer-events-none bg-linear-to-t from-black via-black/10 to-transparent"></div>
        <div className="absolute inset-0 z-10 top-80 md:top-60 left-18 md:left-32 md:w-113">
          <div>
            {showLogo ? (
              <img
                src={showLogo}
                alt={tv?.title}
                className="w-50 md:w-72 object-contain"
              />
            ) : (
              <h1 className="text-2xl md:text-6xl font-bold">{tv?.title}</h1>
            )}
          </div>
          <p className="text-lg mt-4 text-gray-300 line-clamp-4 font-medium">
            {tv?.overview}
          </p>
          <div className="flex gap-4 mt-10">
            <button
              onClick={() => onSelectMovie(tv?.id)}
              className="flex items-center gap-2 hover:scale-105 transition-all px-6 md:px-20 py-3 text-xl whitespace-nowrap font-semibold rounded-xl cursor-pointer bg-blue-600"
            >
              <Play fill="#ffffff" /> Watch Now
            </button>
            <div className="relative group">
              <span className="absolute -top-12 left-1/2 border-gray-600 border -translate-x-1/3 bg-[#222] text-white px-3 py-2 rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-200 font-medium">
                Watchlist
              </span>
              <button
                onClick={() => {
                  if (isInWatchlist) {
                    removeToWatchList(watchListItem);
                  } else {
                    addToWatchList(watchListItem);
                  }
                }}
                className="bg-[#999999a1] py-2 px-4 text-2xl font-semibold rounded-xl cursor-pointer"
              >
                <Plus size={40} />
              </button>
              {showRemoveToast && (
                <div className="fixed right-4 bottom-4 z-50 px-4 py-2 rounded shadow-lg text-xl font-semibold bg-red-600 text-white">
                  Successfully remove in watchlist
                </div>
              )}
              {showAddToast && (
                <div className="fixed right-4 bottom-4 z-50 px-4 py-2 rounded shadow-lg text-xl font-semibold bg-green-600 text-white">
                  Successfully added in watchlist
                </div>
              )}
            </div>
          </div>
          <div className="flex gap-4 mt-10">
            {featuredShows.map((item, idx) => (
              <button
                key={item.id}
                onClick={() => setCurrentIndex(idx)}
                className={`h-3 rounded-full transition-all ${currentIndex === idx ? "w-10 bg-blue-600 transition-all" : "w-3 bg-gray-500 transition-all"}`}
              ></button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
export default TvHero;
