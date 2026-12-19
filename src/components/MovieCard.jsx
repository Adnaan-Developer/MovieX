import React from "react";

const MovieCard = ({ movie, onClick }) => {
  return (
    <div
      onClick={onClick}
      className="shrink-0 flex cursor-pointer group text-white"
    >
      <img
        src={
          movie?.poster_path
            ? `https://image.tmdb.org/t/p/w500${movie?.poster_path}`
            : `https://placehold.co/500x750?text=${movie?.title}`
        }
        alt={movie?.title}
        className="md:w-55 md:h-80 h-45 object-cover rounded-sm group-hover:scale-105 transition"
      />
    </div>
  );
};

export default MovieCard;
