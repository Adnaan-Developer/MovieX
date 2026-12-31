import { Copyright } from "lucide-react";

const Footer = () => {
  return (
    <div className="flex flex-col font-medium py-10 gap-2">
      <p className="text-2xl md:text-3xl items-center justify-center flex">
        🎬Movie X
      </p>
      <p className="text-gray-500 text-lg md:text-xl items-center justify-center flex gap-2">
        <Copyright size={20} /> 2027 Movie X by Adnaan
      </p>
    </div>
  );
};

export default Footer;
