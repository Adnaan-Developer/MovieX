import { useEffect, useRef, useState } from "react";
import axios from "axios";
import { CircleExclamationPoint, Plus, Share2, X } from "lucide-react";
import ScrollBtn from "./ScrollBtn";
import MovieCard from "./MovieCard";

const languages = {
  English: "en-US",
  Hindi: "hi-IN",
  Tamil: "ta-IN",
  Telugu: "te-IN",
};

const apiKey = import.meta.env.VITE_TMDB_API_KEY;

const TvShowsDetails = ({
  selectedTvShowId,
  onClose,
  setSelectedTvShowId,
  addToWatchList,
  removeToWatchList,
}) => {
  const [trailerKey, setTrailerKey] = useState("");
  const [showTrailer, setShowTrailer] = useState(false);
  const [tvShowDetails, setTvShowDetails] = useState(null);
  const [MoreTrailer, setMoreTrailer] = useState([]);
  const [castDetails, setCastDetails] = useState([]);
  const [watchPlatform, setWatchPlatform] = useState([]);
  const [showLogo, setShowLogo] = useState(null);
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
    if (!selectedTvShowId) return;
    const controller = new AbortController();

    setTvShowDetails(null);
    setTrailerKey("");
    setCastDetails([]);
    setWatchPlatform([]);
    setShowLogo(null);
    setShowTrailer(false);
    setDetailsError("");
    setSelectedLanguage("");
    setMoreLikeThis([]);

    const getDetails = async () => {
      try {
        setIsLoading(true);
        const { data } = await axios.get(
          `https://api.themoviedb.org/3/tv/${selectedTvShowId}`,
          {
            params: {
              api_key: apiKey,
            },
            signal: controller.signal,
          },
        );
        setTvShowDetails(data);
      } catch (error) {
        if (controller.signal.aborted || axios.isCancel(error)) {
          return;
        }
        setDetailsError("Unable to load tv details.");
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    const getTrailer = async () => {
      try {
        const { data } = await axios.get(
          `https://api.themoviedb.org/3/tv/${selectedTvShowId}/videos`,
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
          console.log("No Trailer available for this tv show");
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
          `https://api.themoviedb.org/3/tv/${selectedTvShowId}/images`,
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
          `https://api.themoviedb.org/3/tv/${selectedTvShowId}/credits`,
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
          `https://api.themoviedb.org/3/tv/${selectedTvShowId}/watch/providers`,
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
          `https://api.themoviedb.org/3/tv/${selectedTvShowId}/recommendations?language=en-US&page=1`,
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
        setDetailsError("Unable to load tv show details.");
      }
    };

    getDetails();
    const fetchLogo = async () => {
      const logo = await getMovieLogo();
      if (controller.signal.aborted) {
        return null;
      }
      setShowLogo(logo);
    };
    fetchLogo();
    getTrailer();
    getCast();
    whereToWatch();
    getMoreLikeThis();

    return () => {
      controller.abort();
    };
  }, [selectedTvShowId]);

  useEffect(() => {
    if (!selectedTvShowId) return;
    const controller = new AbortController();
    setMoreTrailer([]);
    const getMoreTrailer = async () => {
      const lang = languages[selectedLanguage];
      try {
        const { data } = await axios.get(
          `https://api.themoviedb.org/3/tv/${selectedTvShowId}/videos`,
          {
            params: {
              api_key: apiKey,
              language: lang,
            },
            signal: controller.signal,
          },
        );

        const trailer = (data?.results || []).filter(
          (vid) => vid.site === "YouTube" && vid.type === "Trailer",
        );
        setMoreTrailer(trailer);
        setTrailerKey(trailer[0]?.key);
        if (trailer[0]?.key) {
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
  }, [selectedLanguage, selectedTvShowId]);

  const handleClose = () => {
    onClose();
    setDetailsError("");
    resetMovieData();
  };

  const resetMovieData = () => {
    setTvShowDetails(null);
    setTrailerKey("");
    setCastDetails([]);
    setWatchPlatform([]);
    setShowLogo(null);
    setShowTrailer(false);
    setDetailsError("");
    setIsLoading(false);
    setSelectedLanguage("");
    setMoreLikeThis([]);
    setMoreTrailer([]);
  };

  const handleShare = async () => {
    if (!selectedTvShowId || !tvShowDetails) return;

    setShareMessage("");
    const shareUrl = new URL(window.location.href);

    shareUrl.searchParams.set("tv", String(selectedTvShowId));

    const shareData = {
      title: tvShowDetails.title,
      text: `Check out ${tvShowDetails.title}`,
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
      setShareMessage("Unable to copy the tv link.");
      console.error("Clipboard error", copyError);
    }
  };

  return (
    <div>
      {selectedTvShowId && (
        <div
          onClick={handleClose}
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center pt-20 p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            ref={goToTopRef}
            className="relative w-full max-w-5xl h-full rounded-2xl overflow-y-auto scrollbar-track-transparent scrollbar-thumb-[#333] overflow-x-hidden bg-[#181818]"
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
            ) : tvShowDetails ? (
              <>
                {showTrailer && trailerKey ? (
                  <iframe
                    className="absolute inset-0 aspect-video w-full"
                    src={`https://www.youtube.com/embed/${trailerKey}?autoplay=1&mute=1&playsinline=1`}
                    title={`${tvShowDetails?.title} trailer`}
                    allow="autoplay; encrypted-media; picture-in-picture; "
                    allowFullScreen
                  />
                ) : (
                  <div>
                    <img
                      className="w-full object-cover absolute inset-0"
                      src={`https://image.tmdb.org/t/p/w1280${tvShowDetails?.backdrop_path}`}
                      alt={`${tvShowDetails?.title}`}
                    />

                    {showLogo ? (
                      <img
                        className="h-20 absolute top-60 left-5 z-30 object-contain"
                        src={showLogo}
                        alt={`${tvShowDetails?.title}`}
                      />
                    ) : (
                      <h1 className="text-7xl font-medium absolute top-50 left-5 z-30">
                        {tvShowDetails?.title}
                      </h1>
                    )}
                  </div>
                )}
                <button
                  onClick={handleClose}
                  className="sticky top-5 float-right mr-5 bg-black/70 hover:bg-black p-1 rounded-full z-30"
                >
                  <X size={40} />
                </button>
                <div className="pt-150 px-8">
                  <h1 className="text-5xl font-bold">{tvShowDetails?.name}</h1>
                  <p className="mt-4 text-gray-300">
                    {tvShowDetails?.overview}
                  </p>
                  <p>Country: {tvShowDetails?.origin_country?.join(", ")}</p>
                  <p className="mt-3 text-gray-400 ">
                    Release:{" "}
                    {tvShowDetails?.first_air_date
                      ? tvShowDetails?.first_air_date
                      : "Not Available"}{" "}
                    {" • "} IMDB: {tvShowDetails?.vote_average?.toFixed(1)}
                  </p>
                  <div className="flex gap-2 py-2">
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
                      onClick={() => addToWatchList(tvShowDetails)}
                      className="hover:bg-[#333] my-2 flex gap-2 text-xl items-center bg-black/70 px-4 py-2 rounded-lg"
                    >
                      <Plus /> Watchlist
                    </button>
                  </div>
                  <div className="flex justify-between items-center py-2">
                    <select
                      onChange={(e) => setSelectedLanguage(e.target.value)}
                      className="hover:bg-[#333] bg-black/70 px-4 py-2 rounded-lg"
                      value={selectedLanguage}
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
                      {castDetails.length === 0 ? "No Cast Available" : "Cast"}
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
                      <div key={idx} className="shrink-0 wrap-break-word w-30">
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
                        <h2 className="text-3xl font-semibold">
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
                      <h2 className="text-3xl font-medium">More like this</h2>
                      <ScrollBtn movieContainerRef={moreLikeThisRef} />
                    </div>
                    <div className="h-1 w-50 rounded-full bg-blue-600 mb-2"></div>
                    <div
                      ref={moreLikeThisRef}
                      className="flex gap-4 overflow-x-auto overflow-y-auto scroll-smooth p-2 scrollbar-none"
                    >
                      {moreLikeThis.map((tv) => (
                        <MovieCard
                          key={tv.id}
                          onClick={() => setSelectedTvShowId(tv.id)}
                          movie={tv}
                        />
                      ))}
                    </div>
                  </section>
                  <div className="py-4">
                    <div className="flex justify-between items-center">
                      <h2 className="text-3xl font-medium">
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
                          className="flex flex-col shrink-0 w-70 wrap-break-word cursor-pointer"
                        >
                          <img
                            className="w-70"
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
      )}
    </div>
  );
};

export default TvShowsDetails;
