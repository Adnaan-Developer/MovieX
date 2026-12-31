import axios from "axios";
import { useEffect, useState } from "react";
import { Play, Plus } from "lucide-react";

const apiKey = import.meta.env.VITE_TMDB_API_KEY;
const Hero = ({
  onSelectMovie,
  addToWatchList,
  removeToWatchList,
  watchlist,
  showAddToast,
  showRemoveToast,
}) => {
  const [movies, setMovies] = useState(null);
  const [movieLogo, setMovieLogo] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);

  const featuredMovies = movies?.slice(0, 10) || [];

  const movie = featuredMovies[currentIndex] || null;

  useEffect(() => {
    const getData = async () => {
      try {
        const { data } = await axios.get(
          `https://api.themoviedb.org/3/movie/now_playing`,
          {
            params: {
              api_key: apiKey,
            },
          },
        );

        const featured = data.results.filter((movie) => movie?.backdrop_path);
        setMovies(featured);
      } catch (error) {
        console.log(error);
      }
    };
    getData();
  }, []);

  const getMovieLogo = async (movieId) => {
    try {
      const { data } = await axios.get(
        `https://api.themoviedb.org/3/movie/${movieId}/images`,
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
    if (!movie?.id) return;

    setMovieLogo(null);

    const fetchLogo = async () => {
      const logo = await getMovieLogo(movie?.id);
      setMovieLogo(logo);
    };

    fetchLogo();
  }, [movie?.id]);

  useEffect(() => {
    if (featuredMovies.length === 0) return;

    const interval = setInterval(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % featuredMovies.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [featuredMovies.length]);

  if (!movie) {
    return (
      <div className="bg-black h-[75vh] overflow-hidden text-white">
        Loading...
      </div>
    );
  }
  const watchListItem = movie ? { ...movie, media_type: "movie" } : null;

  const isInWatchlist = watchlist?.some(
    (item) => item?.id === movie?.id && item?.media_type === "movie",
  );

  return (
    <div className="bg-black overflow-hidden text-white ">
      <div className="relative h-[75vh] min-h-190 overflow-hidden leading-6">
        <img
          key={movie.id}
          className="h-full w-full object-cover absolute inset-0"
          src={`https://image.tmdb.org/t/p/original${movie?.backdrop_path}`}
          alt={`${movie?.title}`}
        />
        <div className="absolute inset-0 pointer-events-none bg-linear-to-r from-black via-black/10 to-transparent"></div>
        <div className="absolute inset-0 pointer-events-none bg-linear-to-t from-black via-black/10 to-transparent"></div>
        <div className="absolute inset-0 z-10 top-80 md:top-60 left-18 md:left-32 md:w-113">
          <div>
            {movieLogo ? (
              <img
                src={movieLogo}
                alt={movie?.title}
                className="w-50 md:w-72 object-contain"
              />
            ) : (
              <h1 className="text-2xl md:text-6xl font-bold">{movie?.title}</h1>
            )}
          </div>
          <p className="text-lg mt-4 text-gray-300 line-clamp-4 font-medium">
            {movie?.overview}
          </p>
          <div className="flex gap-4 mt-10">
            <button
              onClick={() => onSelectMovie(movie?.id)}
              className="flex items-center gap-2 hover:scale-105 transition-all md:px-20 px-6 py-3 text-xl whitespace-nowrap font-semibold rounded-xl cursor-pointer bg-blue-600"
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
            {featuredMovies.map((item, idx) => (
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

export default Hero;
