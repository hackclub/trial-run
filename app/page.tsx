'use client'

import { ChevronsDown, ChevronsUp } from "lucide-react";
import { motion, useScroll, useTransform } from "motion/react";


export default function Home() {
  const { scrollYProgress } = useScroll();


  const leftX = useTransform(
    scrollYProgress,
    [0, 0.5, 1, 1.5],
    [0, -50, -100, 1.5]
  );
  const rightX = useTransform(
    scrollYProgress,
    [0, 0.5, 1, 1.5],
    [0, 50, 100, 150],
  );

  return (
    <>
      <main className="min-h-screen bg-shade-1 flex flex-col items-center">
        <motion.img
          src="/graphic-1.png"
          alt=""
          style={{ x: leftX }}
          className="pointer-events-none select-none hidden sm:block fixed z-100 max-h-screen h-screen max-w-[30vw] w-auto -left-10 top-0 drop-shadow-xl drop-shadow-shade-3"
        />
        <motion.img
          src="/graphic-2.png"
          alt=""
          style={{ x: rightX }}
          className="pointer-events-none select-none hidden sm:block fixed z-100 max-h-screen h-screen max-w-[30vw] w-auto -right-10 top-0 drop-shadow-xl drop-shadow-shade-2"
        />
        <section className="relative z-20 min-h-screen flex flex-col w-full items-center justify-between space-y-3 px-4 sm:px-10 py-12 sm:py-20" id="home">

          <a className="text-shade-2 text-2xl sm:text-4xl decoration-none hover:text-shadow-xs hover:text-shadow-shade-3" href="https://hackclub.com">Hack Club</a>
          <div className="flex flex-col gap-2 sm:gap-4 items-center w-full leading-none select-none">
            <h1 className="text-[clamp(5rem,24vw,12rem)] text-shade-3 text-shadow-lg text-shadow-shade-2">Trial</h1>
            <h1 className="text-[clamp(4rem,20vw,10rem)] text-shade-2 text-shadow-lg text-shadow-shade-3 sm:ml-36">Run</h1>
            <h2 className="text-lg sm:text-[2rem] text-shade-3 font-light max-w-[85%] sm:max-w-[50%] text-center mt-4">Build a 3-color site, gather tweaks, upgrade and ship to get prizes!</h2>
          </div>
          <a
            href="https://rsvp.soon.it/trial-run"
            rel="noopener"
            target="_blank"
            className="p-4 text-[clamp(1.5rem,7vw,2rem)] rounded-2xl hover:-translate-y-3 transition-transform bg-shade-2 text-shade-1"
          >
            RSVP now!!
          </a>
          <a href="#how-it-works">
            <ChevronsDown
              size={48}
              className="text-shade-2 hover:drop-shadow-sm hover:drop-shadow-shade-2 transition cursor-pointer animate-bounce mt-4"
            />
          </a>
        </section>

        <section
          id="how-it-works"
          className="relative z-20 min-h-[70vh] sm:min-h-screen w-full flex flex-col items-center justify-center px-4 sm:px-6 py-12 sm:py-20 gap-8 sm:gap-12"
        >
          <h2 className="text-[clamp(2.5rem,12vw,4rem)] text-center text-shade-3">
            How It Works
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 md:gap-10 max-w-3xl w-full">

            <article className="min-h-52 sm:min-h-64 rounded-3xl bg-shade-3 p-6 sm:p-8 text-shade-1 flex flex-col justify-between transition-all duration-300 ease-out hover:-translate-x-4 hover:-translate-y-4 hover:-rotate-3">
              <span className="text-4xl sm:text-5xl font-black">1</span>
              <div>
                <h3 className="text-3xl sm:text-4xl font-bold">Create</h3>
                <p className="mt-3 text-base sm:text-xl">Build your site with 3 colors.</p>
              </div>
            </article>

            <article className="min-h-52 sm:min-h-64 rounded-3xl bg-shade-2 p-6 sm:p-8 text-shade-1 flex flex-col justify-between  transition-all duration-300 ease-out hover:translate-x-4 hover:-translate-y-4 hover:rotate-3">
              <span className="text-4xl sm:text-5xl font-black">2</span>
              <div>
                <h3 className="text-3xl sm:text-4xl font-bold">Hunt</h3>
                <p className="mt-3 text-base sm:text-xl">Gather suggestions from others.</p>
              </div>
            </article>

            <article className="min-h-52 sm:min-h-64 rounded-3xl bg-shade-2 p-6 sm:p-8 text-shade-1 flex flex-col justify-between transition-all duration-300 ease-out hover:-translate-x-4 hover:translate-y-4 hover:-rotate-3">
              <span className="text-4xl sm:text-5xl font-black">3</span>
              <div>
                <h3 className="text-3xl sm:text-4xl font-bold">Upgrade</h3>
                <p className="mt-3 text-base sm:text-xl">Upgrade your project based on the best suggestions.</p>
              </div>
            </article>

            <article className="min-h-52 sm:min-h-64 rounded-3xl bg-shade-3 p-6 sm:p-8 text-shade-1 flex flex-col justify-between  transition-all duration-300 ease-out hover:translate-x-4 hover:translate-y-4 hover:rotate-3">
              <span className="text-4xl sm:text-5xl font-black">4</span>
              <div>
                <h3 className="text-3xl sm:text-4xl font-bold">Ship</h3>
                <p className="mt-3 text-base sm:text-xl">Ship your site and get cool prizes.</p>
              </div>
            </article>

          </div>
          <a href="#prizes">
            <ChevronsDown
              size={38}
              className="text-shade-2 hover:drop-shadow-sm hover:drop-shadow-shade-2 transition cursor-pointer animate-bounce"
            />
          </a>
        </section>

        <section
          id="prizes"
          className="relative z-20 min-h-[70vh] sm:min-h-screen w-full flex flex-col items-center justify-center px-4 sm:px-6 py-12 sm:py-10 gap-10 sm:gap-10"
        >
          <h2 className="text-[clamp(2.5rem,12vw,4rem)] text-center text-shade-3 ">
            What you get
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5 max-w-5xl items-stretch justify-center">
            <article className="group min-h-28 sm:min-h-52 rounded-3xl bg-shade-3 p-4 sm:p-5 text-shade-1 flex flex-col justify-between gap-4 transition-all duration-300 ease-out hover:-translate-y-5">
              <div className="relative drop-shadow-lg drop-shadow-shade-2">
                <img src="/pico8.webp" alt="" className="duotone group-hover:filter-none! transition-all! duration-300! max-h-32 sm:max-h-40 w-full object-contain" />

              </div>

              <p className="mt-2 text-sm sm:text-base">Pico-8 license - Create awesome 8-bit games using this cool software!</p>
            </article>
            <article className="group min-h-28 sm:min-h-52 rounded-3xl bg-shade-3 p-4 sm:p-5 text-shade-1 flex flex-col justify-between gap-4 transition-all duration-300 ease-out hover:-translate-y-5">
              <div className="relative drop-shadow-lg drop-shadow-shade-2">
                <img src="/8bitdo.png" alt="" className="duotone group-hover:filter-none! transition-all! duration-300! max-h-32 sm:max-h-40 w-full object-contain" />
              </div>

              <p className="mt-2 text-sm sm:text-base">8bitdo controller - One of the best controllers to play games!</p>
            </article>
            <article className="group min-h-28 sm:min-h-52 rounded-3xl bg-shade-3 p-4 sm:p-5 text-shade-1 flex flex-col justify-between gap-4 transition-all duration-300 ease-out hover:-translate-y-5">
              <div className="relative drop-shadow-lg drop-shadow-shade-2">
                <img src="/hosting.webp" alt="" className="duotone group-hover:filter-none! transition-all! duration-300! max-h-32 sm:max-h-40 w-full object-contain" />
              </div>

              <p className="mt-2 text-sm sm:text-base">Cloud hosting - Use these to host your beautiful projects!</p>
            </article>
            <article className="group min-h-28 sm:min-h-52 rounded-3xl bg-shade-3 p-4 sm:p-5 text-shade-1 flex flex-col justify-between gap-4 transition-all duration-300 ease-out hover:-translate-y-5">
              <div className="relative drop-shadow-lg drop-shadow-shade-2">
                <img src="/domain.webp" alt="" className="duotone group-hover:filter-none! transition-all! duration-300! max-h-32 sm:max-h-40 w-full object-contain" />
              </div>

              <p className="mt-2 text-sm sm:text-base">11$ domain - Get your own domain for your websites!</p>
            </article>
            <article className="group min-h-28 sm:min-h-52 rounded-3xl bg-shade-3 p-4 sm:p-5 text-shade-1 flex flex-col justify-between transition-all duration-300 ease-out hover:-translate-y-5">
              <div className="relative drop-shadow-lg drop-shadow-shade-2">
                <img src="/keychron.jpg" alt="" className="duotone group-hover:filter-none! transition-all! duration-300! max-h-32 sm:max-h-40 w-full object-contain" />
              </div>

              <p className="mt-2 text-sm sm:text-base">Keychron Q6 ultra - An awesome keyboard. My personal choice!</p>
            </article>
            <article className="group min-h-28 sm:min-h-52 rounded-3xl bg-shade-3 p-4 sm:p-5 text-shade-1 flex flex-col justify-between transition-all duration-300 ease-out hover:-translate-y-5">
              <div className="relative drop-shadow-lg drop-shadow-shade-2">
                <img src="/playdate.png" alt="" className="duotone group-hover:filter-none! transition-all! duration-300! max-h-32 sm:max-h-40 w-full object-contain" />
              </div>

              <p className="mt-2 text-sm sm:text-base">Playdate console - A 1 bit gaming handheld!</p>
            </article>
          </div>
          <h2 className="text-shade-2 text-xl">And a lot more coming up!!</h2>
          <a href="#next-up">
            <ChevronsDown
              size={38}
              className="text-shade-2 hover:drop-shadow-sm hover:drop-shadow-shade-2 transition cursor-pointer animate-bounce"
            />
          </a>
        </section>

        <section
          id="next-up"
          className="relative z-20 min-h-[70vh] sm:min-h-screen w-full flex flex-col items-center justify-center px-4 sm:px-6 py-12 sm:py-20 gap-3 sm:gap-8"
        >
          <h2 className="text-[clamp(2.5rem,12vw,4rem)] text-center text-shade-3 ">
            So... whats next?
          </h2>
          <h3 className="text-[clamp(1.5rem,7vw,2rem)] text-center text-shade-2">The idea sounds amazing right? Cant wait for it to come true!</h3>
          <h3 className="text-[clamp(1.5rem,7vw,1rem)] text-center text-shade-3">You wouldn't mind rsvp'ing for this :D</h3>
          <a
            href="https://rsvp.soon.it/trial-run"
            rel="noopener"
            target="_blank"
            className="p-4 text-[clamp(1.5rem,7vw,2rem)] rounded-2xl hover:-translate-y-3 transition-transform bg-shade-2 text-shade-1"
          >
            RSVP now!!
          </a>

          <a href="#home">
            <ChevronsUp
              size={28}
              className="text-shade-2 hover:drop-shadow-sm hover:drop-shadow-shade-2 transition cursor-pointer animate-bounce"
            />
          </a>

        </section>
        <footer className="w-full border-t border-shade-2 bg-shade-1 flex flex-col sm:flex-row items-center justify-between gap-8 sm:gap-4 px-4 sm:px-8 lg:px-[12%] py-8">
          <div className="flex flex-col items-center gap-2">
            <h2 className="text-shade-2 text-xl">TrialRun YSWS</h2>
            <img src="/trial-run-logo.png" className="h-12 w-12 sm:h-15 sm:w-15" alt="" />
          </div>

          <div className="flex flex-col items-center gap-1">
            <h2 className="text-shade-3 text-lg">made with love</h2>
            <h2 className="text-shade-3 text-lg">for Hack Club</h2>

            <h2 className="text-shade-2 text-sm">by coolcream</h2>

          </div>
          <div className="flex flex-col items-center gap-2">

            <a className="text-shade-3 text-base sm:text-lg text-center hover:-translate-y-1 transition-transform" href="https://hackclub.enterprise.slack.com/archives/ ">Join the slack channel</a>
            <h2 className="text-shade-2 text-xs max-w-xs text-center">fun fact: the whole site is made with 3 colors. even the logo</h2>
          </div>
        </footer>
      </main>
    </>
  );
}
