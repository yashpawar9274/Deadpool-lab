
import React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const About = () => {
  return (
    <div className="min-h-screen bg-gradient-to-b from-deadpool-black to-deadpool-gray dark:from-black dark:to-deadpool-black py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <Card className="deadpool-card dark:bg-deadpool-black/70">
          <CardHeader className="bg-deadpool dark:bg-deadpool/90">
            <CardTitle className="text-2xl md:text-3xl text-white">About Deadpool LAB</CardTitle>
            <CardDescription className="text-white/80">
              The ultimate coding playground
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6 space-y-6 text-white">
            <div className="flex flex-col md:flex-row gap-8 items-center">
              <img 
                src="/lovable-uploads/e120bbc4-a97c-4986-a8a1-729a52ec5bc3.png" 
                alt="Deadpool" 
                className="w-48 h-48 object-contain rounded-lg"
              />
              <div className="space-y-4">
                <h3 className="text-xl font-bold text-deadpool">Welcome to Deadpool LAB!</h3>
                <p>
                  Deadpool LAB is a unique coding playground where you can experiment with JavaScript code and create practical examples.
                  Our platform allows you to run code directly in your browser and save your creations for future reference.
                </p>
              </div>
            </div>
            
            <div className="space-y-4">
              <h3 className="text-xl font-bold text-deadpool">Our Mission</h3>
              <p>
                We aim to provide a fun and interactive environment where programmers of all skill levels can practice, 
                experiment, and share their code. Whether you're a beginner looking to learn the basics
                or an experienced developer testing out new ideas, Deadpool LAB has something for you.
              </p>
            </div>
            
            <div className="space-y-4">
              <h3 className="text-xl font-bold text-deadpool">Features</h3>
              <ul className="list-disc pl-6 space-y-2">
                <li>Live code execution for instant feedback</li>
                <li>Save and organize your code examples</li>
                <li>Offline support with PWA capabilities</li>
                <li>User-friendly interface inspired by Deadpool</li>
                <li>Open platform - no login required</li>
              </ul>
            </div>
            
            <div className="space-y-4">
              <h3 className="text-xl font-bold text-deadpool">Get Started</h3>
              <p>
                Head over to the Practicals page to start creating and running your code examples.
                The platform is completely free and doesn't require any registration!
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default About;
