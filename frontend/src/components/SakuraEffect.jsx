import { SakuraRain } from "sakura-rain/react";

const SAKURA_COLORS = ["#f9a8c9", "#ffc8dd", "#ffafcc", "#fde2e4", "#fff0f5"];
const SAKURA_SIZE = [12, 24];
const SAKURA_OPACITY = [0.45, 0.85];

function SakuraEffect() {
    return (
        <SakuraRain
            count={65}
            speed={0.85}
            wind={0.25}
            size={SAKURA_SIZE}
            colors={SAKURA_COLORS}
            opacity={SAKURA_OPACITY}
            zIndex={20}
            interactive={true}
            respectReducedMotion={true}
        />
    );
}

export default SakuraEffect;
