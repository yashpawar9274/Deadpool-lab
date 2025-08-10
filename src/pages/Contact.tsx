
import React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Mail, Github, Twitter, Instagram } from "lucide-react";
import { useTheme } from "@/contexts/ThemeContext";

const Contact = () => {
  const { theme } = useTheme();
  
  return (
    <div className={`min-h-screen ${theme === "dark" 
      ? "bg-gradient-to-b from-deadpool-black to-deadpool-gray" 
      : "bg-gradient-to-b from-gray-100 to-white"} py-12 px-4 sm:px-6 lg:px-8 transition-colors duration-300`}>
      <div className="max-w-4xl mx-auto">
        <Card className={theme === "dark" ? "deadpool-card" : "bg-white border-2 border-deadpool/20 shadow-lg"}>
          <CardHeader className={`${theme === "dark" ? "bg-deadpool/90" : "bg-deadpool/80"}`}>
            <CardTitle className="text-2xl md:text-3xl text-white">Contact Us</CardTitle>
            <CardDescription className="text-white/80">
              Get in touch with the Deadpool LAB team
            </CardDescription>
          </CardHeader>
          <CardContent className={`pt-6 space-y-8 ${theme === "dark" ? "text-white" : "text-deadpool-black"}`}>
            <div className="flex flex-col md:flex-row gap-8 items-center">
              <img 
                src="/lovable-uploads/e120bbc4-a97c-4986-a8a1-729a52ec5bc3.png" 
                alt="Deadpool" 
                className="w-48 h-48 object-contain rounded-lg"
              />
              <div className="space-y-4">
                <h3 className="text-xl font-bold text-deadpool">We'd Love to Hear from You!</h3>
                <p>
                  Whether you have questions, suggestions, or just want to say hello,
                  feel free to reach out to us through any of the channels below.
                </p>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className={theme === "dark" 
                ? "bg-deadpool-black text-white border border-deadpool/30" 
                : "bg-gray-100 text-deadpool-black border border-deadpool/20"}>
                <CardHeader>
                  <CardTitle className="text-deadpool flex items-center">
                    <Mail className="mr-2" /> Email
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="mb-4">Send us your questions, feedback, or inquiries:</p>
                  <Button className="deadpool-btn w-full">
                    contact@deadpool-lab.com
                  </Button>
                </CardContent>
              </Card>
              
              <Card className={theme === "dark" 
                ? "bg-deadpool-black text-white border border-deadpool/30" 
                : "bg-gray-100 text-deadpool-black border border-deadpool/20"}>
                <CardHeader>
                  <CardTitle className="text-deadpool flex items-center">
                    <Instagram className="mr-2" /> Instagram
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="mb-4">Follow us on Instagram:</p>
                  <a 
                    href="https://www.instagram.com/theitsash" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="block"
                  >
                    <Button className="deadpool-btn w-full">
                      @theitsash
                    </Button>
                  </a>
                </CardContent>
              </Card>
              
              <Card className={`${theme === "dark" 
                ? "bg-deadpool-black text-white border border-deadpool/30" 
                : "bg-gray-100 text-deadpool-black border border-deadpool/20"} md:col-span-2`}>
                <CardHeader>
                  <CardTitle className="text-deadpool flex items-center">
                    <Twitter className="mr-2" /> Social Media
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="mb-4">Follow us for updates and announcements:</p>
                  <div className="flex flex-wrap gap-4">
                    <Button className="deadpool-btn">Twitter</Button>
                    <Button className="deadpool-btn">Facebook</Button>
                    <Button className="deadpool-btn">Instagram</Button>
                    <Button className="deadpool-btn">LinkedIn</Button>
                  </div>
                </CardContent>
              </Card>
            </div>
            
            <div className="text-center pt-4">
              <p>
                We aim to respond to all inquiries within 24-48 hours.
                Thank you for your interest in Deadpool LAB!
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Contact;
