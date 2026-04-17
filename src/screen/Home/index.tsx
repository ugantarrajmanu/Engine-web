import React from "react";
import HandTracker from "../../engine/HandTracker";

const Home = () => {
    return (
        <div style={{ padding: "20px", textAlign: "center" }}>
            <h1>Hand Gesture Tracking</h1>
            <HandTracker />
        </div>
    )
}

export default Home;