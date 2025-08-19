// import dynamic from "next/dynamic";

// /**
//  * disable ssr to avoid pre-rendering issues of Next.js
//  *
//  * we're doing this because we're using a canvas element that can't be pre-rendered by Next.js on the server
//  */
// const App = dynamic(() => import("./App"), { ssr: false });

// export default App;

// app/page.tsx - Main entry point without Room wrapper
import dynamic from "next/dynamic";

// Dynamically import the Home component to ensure it only runs on client
const Home = dynamic(() => import("./App"), { ssr: false });

export default function Page() {
  return <Home />;
}
