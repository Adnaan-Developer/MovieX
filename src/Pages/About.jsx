import { CopyrightIcon } from "lucide-react";
import { FaGithub, FaLinkedin, FaTwitter } from "react-icons/fa6";

const About = () => {
  return (
    <div className="md:ml-20 ml-15">
      <h1 className="text-5xl py-4 font-bold flex items-center gap-2">About</h1>
      <div className="text-2xl md:mx-10 mx-2">
        <p className="py-2">
          Movie Expo is a movie and TV show discovery platform built using
          React.js and Tailwind CSS, powered by the TMDB API. Here, you can
          explore movies, TV shows, different genres, currently playing movies
          in theatres, and upcoming movies and TV shows.
        </p>
        <p className="py-2">
          The Movies section features four rows: Popular, MCU, Now Playing, and
          Top Rated. The TV Shows section offers a similar experience, allowing
          you to discover and explore different shows.
        </p>
        <p className="py-2">
          On the details page, you can find information about movies and TV
          shows, including their names, overviews, countries, release dates,
          languages, trailers, streaming platforms, similar movies, and
          additional trailers.
        </p>
        <p className="py-2">
          I've also created a dedicated Search page where you can search for
          movies and TV shows, explore their details, and watch available
          trailers in different languages.
        </p>
        <p className="py-2">
          The Watchlist page allows you to add your favourite movies and TV
          shows and remove them whenever you want. You can also explore movies
          and TV shows based on different genres through the Categories page.
        </p>
        <p className="pt-4 text-3xl font-medium">Challenges & My Journey</p>
        <p className="py-2">
          Building Movie Expo was a journey full of learning, challenges, and
          problem-solving. I faced difficulties while integrating multiple TMDB
          API endpoints, managing complex API data, handling state between
          components, implementing multiple trailers and language filters, and
          keeping the watchlist synchronised across the application.
        </p>
        <p className="py-2">
          I overcame these challenges through continuous debugging, exploring
          API documentation, improving my understanding of React hooks, and
          experimenting with different approaches until things worked as
          expected.
        </p>

        <p className="py-2">
          I'm Adnaan Hussain, a Frontend Developer from India. I built this
          project with a lot of effort, time, and dedication. Every challenge
          helped me learn something new and improve my frontend development
          skills.
        </p>
        <p className="py-2 font-semibold">
          **Thank you for exploring Movie Expo! Follow me for more projects and
          updates.**
        </p>
        <div className="flex gap-4 py-2 items-center justify-center">
          <a
            target="_main"
            href="https://www.linkedin.com/in/adnaan-hussain-dev"
            className="text-gray-400 hover:text-gray-600 transition"
          >
            <FaLinkedin className="w-15 h-15" />
          </a>
          <a
            target="_main"
            href="https://github.com/Adnaan-developer"
            className="text-gray-400 hover:text-gray-600 transition"
          >
            <FaGithub className="w-15 h-15" />
          </a>
          <a
            target="_main"
            href="https://x.com/adnaan0024"
            className="text-gray-400 hover:text-gray-600 transition"
          >
            <FaTwitter className="w-15 h-15" />
          </a>
        </div>
        <p className="text-gray-500 flex gap-1 py-2 items-center"><CopyrightIcon size={25}/>Adnaan 2026</p>
      </div>
    </div>
  );
};

export default About;
