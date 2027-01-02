import React from "react";
import Preloader from "../components/Preloader";
import Navbar from "../components/Navbar";
import Opening from "../components/Opening";
import Journey from "../components/Journey";
import Gallery from "../components/Gallery";
import Stats from "../components/Stats";
import Campus from "../components/Campus";
import Squad from "../components/Squad";
import Partner from "../components/Partner";
import Faq from "../components/Faq";
import Contact from "../components/Contact";
import Footer from "../components/Footer";
import Motion from "../components/Motion";
import CoinStage from "../components/CoinStage";
import Events from "../components/Events";
import EventPopup from "../components/EventPopup";
import { listEvents, type EventItem } from "../utils/db";

// Rebuilt at once when an admin changes something, and at least every minute
export const revalidate = 60;

// The site must still load if the database is down
const safe = (list: Promise<EventItem[]>) =>
  list.catch((error) => {
    console.error("Events unavailable:", error);
    return [];
  });

export default async function Page() {
  const [shown, [popup]] = await Promise.all([safe(listEvents({ show: true, live: true }, 2)), safe(listEvents({ popup: true, live: true }, 1))]);

  return (
    <>
      <Preloader />
      <Navbar />
      <main>
        <Opening />
        <Events events={shown} />
        <Journey />
        <Gallery />
        <Stats />
        <Campus />
        <Squad />
        <Partner />
        <Faq />
        <Contact />
      </main>
      <Footer />
      <Motion />
      <CoinStage />
      {popup && <EventPopup event={popup} />}
    </>
  );
}
