import React from "react";
import type { Metadata } from "next";
import Navbar from "../../components/Navbar";
import Gallery from "../../components/Gallery";
import Footer from "../../components/Footer";
import Motion from "../../components/Motion";

export const metadata: Metadata = {
  title: "Gallery - Hult Prize RCCIIT",
  description: "Moments captured at Hult Prize RCCIIT.",
};

export default function GalleryPage() {
  return (
    <>
      <Navbar />
      <main className="pt-12 md:pt-16">
        <Gallery />
      </main>
      <Footer />
      <Motion />
    </>
  );
}
