import React from "react";
import MainLayout from "@/components/layouts/MainLayout";

const HomePage = () => {
  return (
      <MainLayout>
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-4">Welcome to My Website</h1>
          <p className="text-lg">This is the home page of my website.</p>
        </div>
      </MainLayout>
  );
};

export default HomePage;