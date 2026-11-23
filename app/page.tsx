import { ChevronsDown } from "lucide-react";
import Image from "next/image";

export default function Home() {
  return (
    <>
      <main className="min-h-screen bg-shade-1 flex flex-col items-center justify-between px-10 py-20">
        <img
          src="/graphic-1.png"
          alt=""
          className="fixed max-h-screen min-h-0 w-auto object-contain left-0 top-0"
        />
        <img
          src="/graphic-2.png"
          alt=""
          className="fixed max-h-screen min-h-0 w-auto object-contain right-0 top-0"
        />
        <a className="text-shade-2 text-4xl decoration-none hover:text-shadow-xs hover:text-shadow-shade-3" href="https://hackclub.com">Hack Club</a>
        <div className="flex flex-col items-center w-full leading-none select-none">
          <h1 className="text-[12rem] text-shade-3 text-shadow-lg text-shadow-shade-2">Triple</h1>
          <h1 className="text-[10rem] text-shade-2 text-shadow-lg text-shadow-shade-3 ml-36">Run</h1>
        </div>
        <ChevronsDown
          size={60}
          className="text-shade-3 hover:drop-shadow-sm hover:drop-shadow-shade-3 transition cursor-pointer animate-bounce"
        />
      </main>
    </>
  );
}
