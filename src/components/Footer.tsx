
import React from "react";
import { Link } from "react-router-dom";
import { Instagram, Heart, Phone } from "lucide-react";
import { useTheme } from "@/contexts/ThemeContext";

const Footer = () => {
  const { theme, accent } = useTheme();
  
  const handleWhatsAppClick = () => {
    window.open(`https://wa.me/7385066631?text=${encodeURIComponent("Hey deadpool LAB owner")}`, "_blank");
  };

  return (
    <footer className={`${theme === "dark" ? "bg-deadpool-black" : "bg-gray-100"} text-${theme === "dark" ? "white" : "deadpool-black"} border-t-2 transition-colors duration-300`}
      style={{ borderColor: `var(--accent-color-primary)` }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h3 className="text-xl font-bold mb-4 flex items-center">
              <span className={theme === "dark" ? "text-white" : "text-deadpool-black"}>Deadpool</span>
              <span style={{ color: `var(--accent-color-primary)` }} className="ml-1">3.0</span>
              <span className={theme === "dark" ? "text-white" : "text-deadpool-black"}>LAB</span>
            </h3>
            <p className={theme === "dark" ? "text-gray-400" : "text-gray-600"}>
              A practical lab website where you can add your practicals. Created in Deadpool style.
            </p>
          </div>
          <div>
            <h3 className="text-xl font-bold mb-4">Navigation</h3>
            <ul className="space-y-2">
              <li>
                <Link to="/" className={`${theme === "dark" ? "text-gray-400" : "text-gray-600"} hover:text-deadpool transition-colors`}>
                  Home
                </Link>
              </li>
              <li>
                <Link to="/practicals" className={`${theme === "dark" ? "text-gray-400" : "text-gray-600"} hover:text-deadpool transition-colors`}>
                  Practicals
                </Link>
              </li>
              <li>
                <Link to="/about" className={`${theme === "dark" ? "text-gray-400" : "text-gray-600"} hover:text-deadpool transition-colors`}>
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/contact" className={`${theme === "dark" ? "text-gray-400" : "text-gray-600"} hover:text-deadpool transition-colors`}>
                  Contact
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="text-xl font-bold mb-4">Contact</h3>
            <div className="space-y-2">
              <a
                href="https://www.instagram.com/theitsash"
                target="_blank"
                rel="noopener noreferrer"
                className={`flex items-center ${theme === "dark" ? "text-gray-400" : "text-gray-600"} hover:text-deadpool transition-colors`}
              >
                <Instagram className="w-5 h-5 mr-2" />
                @theitsash
              </a>
              <button
                onClick={handleWhatsAppClick}
                className={`flex items-center ${theme === "dark" ? "text-gray-400" : "text-gray-600"} hover:text-deadpool transition-colors`}
              >
                <Phone className="w-5 h-5 mr-2" />
                +91 7385066631
              </button>
            </div>
          </div>
        </div>
        <div className={`border-t mt-8 pt-6 flex flex-col sm:flex-row justify-between items-center`}
          style={{ borderColor: `var(--accent-color-primary, #E30022)` }}
        >
          <p className={theme === "dark" ? "text-gray-400" : "text-gray-600"}>
            &copy; {new Date().getFullYear()} Deadpool 3.0 LAB. All rights reserved.
          </p>
          <p className={`${theme === "dark" ? "text-gray-400" : "text-gray-600"} mt-2 sm:mt-0 flex items-center`}>
            Made with <Heart className="w-4 h-4 mx-1" style={{ color: `var(--accent-color-primary)` }} /> by Yash Pawar
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
