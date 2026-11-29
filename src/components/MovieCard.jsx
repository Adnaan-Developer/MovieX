import React from "react";

const MovieCard = ({ movie, onClick}) => {
  return (
    <div onClick={onClick} className="shrink-0 cursor-pointer group text-white">
        <img src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`} alt={movie.title} className="w-55 h-80 object-cover rounded-sm group-hover:scale-105 transition" />
    </div>
  );
};

export default MovieCard;
