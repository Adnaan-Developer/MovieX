import { useEffect, useRef, useState } from "react";
import axios from "axios";
import {
  Bookmark,
  CircleCheck,
  CircleExclamationPoint,
  CircleX,
  Share2,
  X,
} from "lucide-react";
import ScrollBtn from "./ScrollBtn";
import MovieCard from "./MovieCard";

const languages = {
  English: "en-US",
  Hindi: "hi-IN",
  Tamil: "ta-IN",
  Telugu: "te-IN",
};

const apiKey = import.meta.env.VITE_TMDB_API_KEY;

const MovieDetails = ({
  selectedMovieId,
  onClose,
  setSelectedMovieId,
  addToWatchList,
  removeToWatchList,
  watchlist,
  showAddToast,
  showRemoveToast,
}) => {
  const [trailerKey, setTrailerKey] = useState("");
  const [showTrailer, setShowTrailer] = useState(false);
  const [movieDetails, setMovieDetails] = useState(null);
  const [MoreTrailer, setMoreTrailer] = useState([]);
  const [castDetails, setCastDetails] = useState([]);
  const [watchPlatform, setWatchPlatform] = useState([]);
  const [movieLogo, setMovieLogo] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState("");
  const [moreLikeThis, setMoreLikeThis] = useState([]);
  const [selectedLanguage, setSelectedLanguage] = useState("English");
  const [shareMessage, setShareMessage] = useState("");
  const castContainerRef = useRef(null);
  const moreLikeThisRef = useRef(null);
  const trailerAndMoreRef = useRef(null);
  const goToTopRef = useRef(null);
  const watchPlatformRef = useRef(null);

  useEffect(() => {
    if (!selectedMovieId) return;
    const controller = new AbortController();

    setMovieDetails(null);
    setTrailerKey("");
    setCastDetails([]);
    setWatchPlatform([]);
    setMovieLogo(null);
    setShowTrailer(false);
    setDetailsError("");
    setSelectedLanguage("English");
    setMoreLikeThis([]);

    const getDetails = async () => {
      try {
        setIsLoading(true);
        const { data } = await axios.get(
          `https://api.themoviedb.org/3/movie/${selectedMovieId}`,
          {
            params: {
              api_key: apiKey,
            },
            signal: controller.signal,
          },
        );
        setMovieDetails(data);
      } catch (error) {
        if (controller.signal.aborted || axios.isCancel(error)) {
          return;
        }
        setDetailsError("Unable to load movie details.");
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    const getTrailer = async () => {
      try {
        const { data } = await axios.get(
          `https://api.themoviedb.org/3/movie/${selectedMovieId}/videos`,
          {
            params: {
              api_key: apiKey,
            },
            signal: controller.signal,
          },
        );
        const trailer =
          data?.results?.find(
            (video) =>
              video.site === "YouTube" &&
              video.type === "Trailer" &&
              video.official == true,
          ) ||
          data?.results?.find(
            (video) => video.site === "YouTube" && video.type === "Trailer",
          );

        if (trailer) {
          setTrailerKey(trailer?.key);
          setShowTrailer(true);
        } else {
          console.log("No Trailer available for this movie");
        }
      } catch (error) {
        if (!controller.signal.aborted && !axios.isCancel(error)) {
          console.error("Trailer request failed:", error);
        }
      }
    };

    const getMovieLogo = async () => {
      try {
        const { data } = await axios.get(
          `https://api.themoviedb.org/3/movie/${selectedMovieId}/images`,
          {
            params: {
              api_key: apiKey,
              include_image_languages: "en,null",
            },
            signal: controller.signal,
          },
        );
        const logos = data.logos || [];
        const selectedLogo =
          logos.find((logo) => logo.iso_639_1 === "en") || logos[0];
        return selectedLogo
          ? `https://image.tmdb.org/t/p/original${selectedLogo.file_path}`
          : null;
      } catch (error) {
        if (!controller.signal.aborted && !axios.isCancel(error)) {
          console.error("Movie logo request failed:", error);
        }
      }
    };

    const getCast = async () => {
      try {
        const { data } = await axios.get(
          `https://api.themoviedb.org/3/movie/${selectedMovieId}/credits`,
          {
            params: {
              api_key: apiKey,
            },
            signal: controller.signal,
          },
        );
        setCastDetails(data.cast);
      } catch (error) {
        if (!controller.signal.aborted && !axios.isCancel(error)) {
          console.error("Cast request failed:", error);
        }
      }
    };

    const whereToWatch = async () => {
      try {
        const { data } = await axios.get(
          `https://api.themoviedb.org/3/movie/${selectedMovieId}/watch/providers`,
          {
            params: {
              api_key: apiKey,
            },
            signal: controller.signal,
          },
        );
        const provider = data?.results?.IN;
        const flatrate = provider?.flatrate || [];
        const rent = provider?.rent || [];

        if (flatrate?.length > 0) {
          setWatchPlatform(flatrate);
        } else if (rent?.length > 0) {
          setWatchPlatform(rent);
        } else {
          setWatchPlatform([]);
        }
      } catch (error) {
        if (!controller.signal.aborted && !axios.isCancel(error)) {
          console.error("Where to Watch request failed:", error);
        }
      }
    };

    const getMoreLikeThis = async () => {
      try {
        const { data } = await axios.get(
          `https://api.themoviedb.org/3/movie/${selectedMovieId}/recommendations?language=en-US&page=1`,
          {
            params: {
              api_key: apiKey,
            },
            signal: controller.signal,
          },
        );
        setMoreLikeThis(data.results);
      } catch (error) {
        if (controller.signal.aborted || axios.isCancel(error)) {
          return;
        }
        setDetailsError("Unable to load movie details.");
      }
    };

    getDetails();
    const fetchLogo = async () => {
      const logo = await getMovieLogo();
      if (controller.signal.aborted) {
        return null;
      }
      setMovieLogo(logo);
    };
    fetchLogo();
    getTrailer();
    getCast();
    whereToWatch();
    getMoreLikeThis();

    return () => {
      controller.abort();
    };
  }, [selectedMovieId]);

  useEffect(() => {
    if (!selectedMovieId) return;
    const controller = new AbortController();
    setMoreTrailer([]);
    const getMoreTrailer = async () => {
      const lang = languages[selectedLanguage];
      try {
        const { data } = await axios.get(
          `https://api.themoviedb.org/3/movie/${selectedMovieId}/videos`,
          {
            params: {
              api_key: apiKey,
              language: lang,
            },
            signal: controller.signal,
          },
        );

        const videos = data?.results || [];
        const trailer = videos.filter(
          (vid) => vid.site === "YouTube" && vid.type === "Trailer",
        );

        setMoreTrailer(trailer);

        const selectedTrailer =
          trailer.find((vid) => vid.official === true) || trailer[0];
        if (selectedTrailer?.key) {
          setTrailerKey(selectedTrailer.key);
          setShowTrailer(true);
        } else {
          setShowTrailer(false);
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          console.log("Trailer request failed:", error);
        }
      }
    };
    getMoreTrailer();
    return () => {
      controller.abort();
    };
  }, [selectedLanguage, selectedMovieId]);

  const handleClose = () => {
    onClose();
    setDetailsError("");
    resetMovieData();
  };

  const resetMovieData = () => {
    setMovieDetails(null);
    setTrailerKey("");
    setCastDetails([]);
    setWatchPlatform([]);
    setMovieLogo(null);
    setShowTrailer(false);
    setDetailsError("");
    setIsLoading(false);
    setSelectedLanguage("English");
    setMoreLikeThis([]);
    setMoreTrailer([]);
  };

  const handleShare = async () => {
    if (!selectedMovieId || !movieDetails) return;

    setShareMessage("");
    const shareUrl = new URL(window.location.href);

    shareUrl.searchParams.set("movie", String(selectedMovieId));

    const shareData = {
      title: movieDetails.title,
      text: `Check out ${movieDetails.title}`,
      url: shareUrl.toString(),
    };

    if (typeof navigator.share === "function") {
      try {
        await navigator.share(shareData);
        return;
      } catch (error) {
        if (error.name === "AbortError") return;
        console.error("Native sharing failed:", error);
      }
    }

    try {
      if (!navigator.clipboard?.writeText) {
        setShareMessage("Copying is not supported in this browser.");
        return;
      }

      await navigator.clipboard?.writeText(shareUrl.toString());
      setShareMessage("Link copied to clipboard!");
    } catch (copyError) {
      setShareMessage("Unable to copy the movie link.");
      console.error("Clipboard error", copyError);
    }
  };

  const watchListItem = movieDetails
    ? { ...movieDetails, media_type: "movie" }
    : null;

  const isInWatchlist = watchlist?.some(
    (item) => item?.id === movieDetails?.id && item?.media_type === "movie",
  );
  return (
    <div>
      {selectedMovieId && (
        <div
          onClick={handleClose}
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4 pt-20"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-none md:max-w-5xl h-[92dvh] sm:h-[90dvh] sm:w-[92vw] rounded-t-2xl sm:rounded-2xl overflow-x-hidden bg-[#181818]"
          >
            <button
              onClick={handleClose}
              className="absolute top-3 md:top-5 float-right right-3 md:right-5 bg-black/70 hover:bg-black p-1 rounded-full z-60"
            >
              <X size={30} />
            </button>
            <div
              ref={goToTopRef}
              className="h-full w-full overflow-y-auto overflow-x-hidden scrollbar-track-transparent scrollbar-thumb-[#333]"
            >
              {isLoading ? (
                <div className="absolute top-0 left-0 z-50 h-2 w-full overflow-hidden bg-white/10">
                  <div className="top-loader-segment absolute top-0 h-full w-[35%] rounded-full bg-blue-600"></div>
                </div>
              ) : detailsError ? (
                <div className="text-5xl font-bold pt-80 flex flex-col justify-center items-center gap-4">
                  {detailsError}{" "}
                  <p className="text-red-600">
                    <CircleExclamationPoint size={60} />
                  </p>
                </div>
              ) : movieDetails ? (
                <>
                  {showTrailer && trailerKey ? (
                    <div className="w-full aspect-video overflow-hidden bg-black">
                      <iframe
                        className="w-full aspect-video overflow-hidden bg-black"
                        src={`https://www.youtube.com/embed/${trailerKey}?autoplay=1&mute=1&playsinline=1`}
                        title={`${movieDetails?.title} trailer`}
                        allow="autoplay; encrypted-media; picture-in-picture; "
                        allowFullScreen
                      />
                    </div>
                  ) : (
                    <div className="relative aspect-video w-full bg-black">
                      <img
                        className="w-full object-cover h-full block"
                        src={`https://image.tmdb.org/t/p/w1280${movieDetails?.backdrop_path}`}
                        alt={`${movieDetails?.title}`}
                      />
                      <div className="absolute inset-0 bg-linear-to-t from-[#181818] via-transparent to-transparent">
                        {movieLogo ? (
                          <img
                            className="md:h-20 absolute h-10 bottom-6 md:left-8 left-4 z-30 object-contain"
                            src={movieLogo}
                            alt={`${movieDetails?.title}`}
                          />
                        ) : (
                          <h1 className="md:text-7xl text-2xl font-medium absolute bottom-6 md:left-8 left-4 z-30">
                            {movieDetails?.title}
                          </h1>
                        )}
                      </div>
                    </div>
                  )}

                  <div className="px-4 md:px-8 pt-4">
                    <h1 className="text-3xl pt-4 md:text-5xl font-bold">
                      {movieDetails?.title}
                    </h1>
                    <p className="mt-4 text-gray-300">
                      {movieDetails?.overview}
                    </p>
                    <p>
                      {movieDetails?.genres.map((item) => item.name).join(", ")}
                    </p>
                    <p>
                      {" "}
                      Runtime: {Math.floor(movieDetails?.runtime / 60)} hr{" "}
                      {movieDetails?.runtime % 60} min
                    </p>
                    <p>Country: {movieDetails?.origin_country?.join(", ")}</p>
                    <p className="mt-3 text-gray-400 ">
                      Release:{" "}
                      {movieDetails?.release_date
                        ? movieDetails?.release_date
                        : "Not Available"}{" "}
                      {" • "} IMDB: {movieDetails?.vote_average?.toFixed(1)}
                    </p>
                    <div className="md:flex gap-2 py-2">
                      <div>
                        <button
                          onClick={handleShare}
                          className="hover:bg-[#333] my-2 flex gap-2 text-xl items-center bg-black/70 px-4 py-2 rounded-lg"
                        >
                          <Share2 /> Share
                        </button>
                        {shareMessage && (
                          <p className="text-sm text-green-400 mt-2">
                            {shareMessage}
                          </p>
                        )}
                      </div>
                      <button
                        onClick={() => {
                          if (isInWatchlist) {
                            removeToWatchList(watchListItem);
                          } else {
                            addToWatchList(watchListItem);
                          }
                        }}
                        className="hover:bg-[#333] my-2 flex gap-2 text-xl items-center bg-black/70 px-4 py-2 rounded-lg"
                      >
                        {isInWatchlist ? (
                          <>
                            <Bookmark fill="white" size={32} />
                            Remove from watchlist
                          </>
                        ) : (
                          <>
                            <Bookmark size={32} />
                            Add Watchlist
                          </>
                        )}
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
                    <div className="flex justify-between items-center py-2">
                      <select
                        onChange={(e) => setSelectedLanguage(e.target.value)}
                        className="hover:bg-[#333] bg-black/70 px-4 py-2 rounded-lg"
                      >
                        <option value="English">English</option>
                        <option value="Hindi">Hindi</option>
                        <option value="Tamil">Tamil</option>
                        <option value="Telugu">Telugu</option>
                      </select>
                      {showTrailer && (
                        <div>
                          <button
                            className="gap-2 z-30 hover:bg-[#333] cursor-pointer bg-black/70 px-4 py-2 rounded-lg flex"
                            onClick={() => {
                              setShowTrailer(false);
                              setTrailerKey("");
                            }}
                          >
                            <X /> Close Trailer
                          </button>
                        </div>
                      )}
                    </div>
                    <div className="flex justify-between items-center py-2">
                      <h2 className="text-4xl font-semibold">
                        {castDetails.length === 0
                          ? "No Cast Available"
                          : "Cast"}
                      </h2>
                      {castDetails.length > 5 && (
                        <ScrollBtn movieContainerRef={castContainerRef} />
                      )}
                    </div>
                    <div
                      ref={castContainerRef}
                      className="flex gap-4 overflow-x-auto overflow-y-auto scroll-smooth scrollbar-none pb-6"
                    >
                      {castDetails?.map((elem, idx) => (
                        <div
                          key={idx}
                          className="shrink-0 wrap-break-word w-30"
                        >
                          <img
                            className="h-40 w-30 object-top object-cover rounded-xl"
                            src={
                              elem?.profile_path
                                ? `https://image.tmdb.org/t/p/w185${elem?.profile_path}`
                                : `https://placehold.co/500x750?text=No+Image`
                            }
                            alt={`${elem?.name}`}
                          />
                          <p className="font-medium text-gray-300">
                            {elem?.name}
                          </p>
                          <p className="text-gray-400">{elem?.character}</p>
                        </div>
                      ))}
                    </div>
                    {watchPlatform.length > 0 && (
                      <section className="py-2">
                        <div className="flex justify-between items-center pb-2">
                          <h2 className="text-2xl md:text-3xl font-semibold">
                            Where to Watch
                          </h2>
                          {watchPlatform.length > 6 && (
                            <ScrollBtn movieContainerRef={watchPlatformRef} />
                          )}
                        </div>
                        <div
                          ref={watchPlatformRef}
                          className="flex gap-4 overflow-x-auto overflow-y-auto scroll-smooth scrollbar-none"
                        >
                          {watchPlatform?.map((elem, idx) => (
                            <div
                              key={idx}
                              className="shrink-0 wrap-break-word w-30"
                            >
                              <img
                                className="h-30 w-30 object-cover rounded-sm"
                                src={`https://image.tmdb.org/t/p/w185${elem?.logo_path}`}
                                alt={`${elem?.provider_name}`}
                              />
                              <p className="font-medium text-gray-300">
                                {elem?.provider_name}
                              </p>
                            </div>
                          ))}
                        </div>
                      </section>
                    )}
                    <section className="py-4">
                      <div className="flex justify-between items-center">
                        <h2 className="text-2xl md:text-3xl font-medium">
                          More like this
                        </h2>
                        <ScrollBtn movieContainerRef={moreLikeThisRef} />
                      </div>
                      <div className="h-1 w-40 md:w-50 rounded-full bg-blue-600 mb-2"></div>
                      <div
                        ref={moreLikeThisRef}
                        className="flex gap-4 overflow-x-auto overflow-y-auto scroll-smooth p-2 scrollbar-none"
                      >
                        {moreLikeThis.map((movie) => (
                          <MovieCard
                            key={movie.id}
                            onClick={() => setSelectedMovieId(movie.id)}
                            movie={movie}
                          />
                        ))}
                      </div>
                    </section>
                    <div className="py-4">
                      <div className="flex justify-between items-center">
                        <h2 className="text-2xl md:text-3xl font-medium">
                          {MoreTrailer.length > 0
                            ? "Trailer and More"
                            : "No Trailers available"}
                        </h2>
                        {MoreTrailer.length > 3 && (
                          <ScrollBtn movieContainerRef={trailerAndMoreRef} />
                        )}
                      </div>
                      <div
                        ref={trailerAndMoreRef}
                        className="flex gap-4 overflow-x-auto overflow-y-auto scroll-smooth p-4 scrollbar-none"
                      >
                        {MoreTrailer.map((video, idx) => (
                          <div
                            key={idx}
                            className="flex flex-col shrink-0 w-50 md:w-70 wrap-break-word cursor-pointer"
                          >
                            <img
                              className="w-50 md:w-70"
                              onClick={() => {
                                setTrailerKey(video.key);
                                setShowTrailer(true);
                                goToTopRef.current?.scrollTo({
                                  top: 0,
                                  behavior: "smooth",
                                });
                              }}
                              src={`https://img.youtube.com/vi/${video.key}/mqdefault.jpg`}
                              alt={video.name}
                            />
                            <p className="text-xl">{video.name}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </>
              ) : null}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MovieDetails;
