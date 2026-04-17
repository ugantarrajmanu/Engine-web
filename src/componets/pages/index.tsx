import { lazy, Suspense } from "react";
import { useParams } from "react-router";

const Home = lazy(() => import("../../screen/Home"));
const About = lazy(() => import("../../screen/About"));

const Pages = () => {
  const { app } = useParams();

  let screen = null;
  switch (app) {
    case "home":
      screen = (
        <Suspense fallback={<div>Loading...</div>}>
          <Home />
        </Suspense>
      );
      break;
    case "about":
      screen = (
        <Suspense fallback={<div>Loading...</div>}>
          <About />
        </Suspense>
      );
      break;
    default:
      screen = (
        <Suspense fallback={<div>Loading...</div>}>
          <Home />
        </Suspense>
      );
      break;
  }

  return (
    <div>
      <div>{screen}</div>
    </div>
  );
};

export default Pages;
