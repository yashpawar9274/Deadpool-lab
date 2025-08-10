
import React, { useEffect } from "react";
import { useLocation, Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Home, ArrowLeft } from "lucide-react";

const NotFound = () => {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    console.error(
      "404 Error: User attempted to access non-existent route:",
      location.pathname
    );
  }, [location.pathname]);

  const handleGoBack = () => {
    navigate(-1);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-deadpool-black to-deadpool-gray p-4">
      <div className="text-center max-w-md">
        <h1 className="text-9xl font-bold text-deadpool mb-4">404</h1>
        <p className="text-2xl text-white font-bold mb-4">
          वाह! यहां कुछ भी नहीं है!
        </p>
        <p className="text-lg text-gray-300 mb-6">
          लगता है आप खो गए हैं। यह पेज <code className="bg-deadpool-gray px-2 py-1 rounded text-deadpool">{location.pathname}</code> मौजूद नहीं है।
        </p>
        <p className="text-sm text-gray-400 mb-8">
          डेडपूल ने इस पेज को खा लिया है या शायद यह कभी था ही नहीं।
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button onClick={handleGoBack} variant="outline" className="text-lg px-6 py-2">
            <ArrowLeft className="mr-2 h-5 w-5" /> वापस जाएं
          </Button>
          <Link to="/">
            <Button className="deadpool-btn text-lg px-6 py-2 w-full sm:w-auto">
              <Home className="mr-2 h-5 w-5" /> होम पेज
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
