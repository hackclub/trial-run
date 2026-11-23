'use client'

import { ChevronsDown } from "lucide-react";
import { motion, useScroll, useTransform } from "motion/react";

export default function Home() {
  const { scrollYProgress } = useScroll();


  const leftX = useTransform(scrollYProgress, [0, 0.5], [0, -48]);
  const rightX = useTransform(scrollYProgress, [0, 0.5], [0, 48]);

  return (
    <>
      <main className="min-h-screen bg-shade-1 flex flex-col items-center">
        <motion.img
          src="/graphic-1.png"
          alt=""
          style={{ x: leftX }}
          className="hidden sm:block fixed z-100 max-h-screen max-w-[30vw] w-auto object-contain -left-10 top-0 drop-shadow-xl drop-shadow-shade-3"
        />
        <motion.img
          src="/graphic-2.png"
          alt=""
          style={{ x: rightX }}
          className="hidden sm:block fixed z-100 max-h-screen max-w-[30vw] w-auto object-contain -right-10 top-0 drop-shadow-xl drop-shadow-shade-2"
        />
        <section className="relative z-20 min-h-screen flex flex-col w-full items-center justify-between px-4 sm:px-10 py-12 sm:py-20" id="home">

          <a className="text-shade-2 text-2xl sm:text-4xl decoration-none hover:text-shadow-xs hover:text-shadow-shade-3" href="https://hackclub.com">Hack Club</a>
          <div className="flex flex-col gap-2 sm:gap-4 items-center w-full leading-none select-none">
            <h1 className="text-[clamp(5rem,24vw,12rem)] text-shade-3 text-shadow-lg text-shadow-shade-2">Triple</h1>
            <h1 className="text-[clamp(4rem,20vw,10rem)] text-shade-2 text-shadow-lg text-shadow-shade-3 sm:ml-36">Run</h1>
            <h2 className="text-lg sm:text-[2rem] text-shade-3 font-light max-w-[85%] sm:max-w-[50%] text-center mt-4">Build a 3-color site, gather weak, upgrade and ship to get prizes!</h2>
          </div>
          <a href="#how-it-works">
            <ChevronsDown
              size={48}
              className="text-shade-2 hover:drop-shadow-sm hover:drop-shadow-shade-2 transition cursor-pointer animate-bounce"
            />
          </a>
        </section>

        <section
          id="how-it-works"
          className="relative z-20 min-h-[70vh] sm:min-h-screen w-full flex flex-col items-center justify-center px-4 sm:px-6 py-12 sm:py-20 gap-8 sm:gap-12"
        >
          <h2 className="text-[clamp(2.5rem,12vw,4rem)] text-center text-shade-3 text-shadow-sm text-shadow-shade-2">
            How It Works
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 md:gap-10 max-w-3xl w-full">

            <article className="min-h-52 sm:min-h-64 rounded-3xl bg-shade-3 p-6 sm:p-8 text-shade-1 flex flex-col justify-between transition-all duration-300 ease-out hover:-translate-x-3 hover:-translate-y-3 hover:-rotate-2">
              <span className="text-4xl sm:text-5xl font-black">1</span>
              <div>
                <h3 className="text-3xl sm:text-4xl font-bold">Create</h3>
                <p className="mt-3 text-base sm:text-xl">Build your three color site.</p>
              </div>
            </article>

            <article className="min-h-52 sm:min-h-64 rounded-3xl bg-shade-2 p-6 sm:p-8 text-shade-1 flex flex-col justify-between sm:translate-y-10 transition-all duration-300 ease-out hover:translate-x-3 hover:-translate-y-3 hover:rotate-2">
              <span className="text-4xl sm:text-5xl font-black">2</span>
              <div>
                <h3 className="text-3xl sm:text-4xl font-bold">Hunt</h3>
                <p className="mt-3 text-base sm:text-xl">Gather suggestions from others.</p>
              </div>
            </article>

            <article className="min-h-52 sm:min-h-64 rounded-3xl bg-shade-2 p-6 sm:p-8 text-shade-1 flex flex-col justify-between transition-all duration-300 ease-out hover:-translate-x-3 hover:translate-y-3 hover:-rotate-2">
              <span className="text-4xl sm:text-5xl font-black">3</span>
              <div>
                <h3 className="text-3xl sm:text-4xl font-bold">Upgrade</h3>
                <p className="mt-3 text-base sm:text-xl">Upgrade your project based on the best suggestions.</p>
              </div>
            </article>

            <article className="min-h-52 sm:min-h-64 rounded-3xl bg-shade-3 p-6 sm:p-8 text-shade-1 flex flex-col justify-between sm:translate-y-10 transition-all duration-300 ease-out hover:translate-x-3 hover:-translate-y-3 hover:rotate-2">
              <span className="text-4xl sm:text-5xl font-black">4</span>
              <div>
                <h3 className="text-3xl sm:text-4xl font-bold">Ship</h3>
                <p className="mt-3 text-base sm:text-xl">Ship your site and get cool prizes.</p>
              </div>
            </article>

          </div>
        </section>
      </main>
    </>
  );
}
