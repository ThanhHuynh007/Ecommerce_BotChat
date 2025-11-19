import React from "react";
import Header from "../HeaderComponent/Header";
import BottomNav from "../BottomNav/BottomNav";

const Default = ({ children }) => {
  return (
    <div className="min-h-screen bg-tikiGray">
      <Header />
      <main className="mx-auto w-full max-w-[1280px] px-4 pb-20 pt-4">
        {children}
      </main>
      <BottomNav />
    </div>
  );
};

export default Default;
