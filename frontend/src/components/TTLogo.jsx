import logo from "../assets/tt-logo.jpg";

export default function TTLogo({ className = "h-10 w-10" }) {
  return (
    <img
      src={logo}
      alt="Tashkent Topexpert Technikum"
      draggable={false}
      className={`shrink-0 rounded-xl object-cover ${className}`}
    />
  );
}