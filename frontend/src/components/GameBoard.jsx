export default function GameBoard({ board, colors }) {
    return (
        <div className="flex w-full max-w-[330px] flex-col gap-1.5 sm:max-w-[360px] sm:gap-2">
            {board.map((row, rowIndex) => (
                <div
                    key={rowIndex}
                    className="flex justify-center gap-1.5 sm:gap-2"
                >
                    {row.map((letter, columnIndex) => {
                        const color = colors[rowIndex][columnIndex];
                        const hasLetter = letter !== "";

                        let tileStyle =
                            "border-ink/25 bg-ivory text-ink";
                        let motionClass = "";

                        if (color === "green") {
                            tileStyle =
                                "border-[#1f3f2f] bg-forest text-ivory shadow-[0_2px_0_rgba(31,63,47,0.28)]";
                            motionClass = "animate-tile-reveal";
                        } else if (color === "yellow") {
                            tileStyle =
                                "border-[#a67820] bg-mustard text-ink shadow-[0_2px_0_rgba(166,120,32,0.28)]";
                            motionClass = "animate-tile-reveal";
                        } else if (color === "gray") {
                            tileStyle =
                                "border-[#433f39] bg-muted text-ivory shadow-[0_2px_0_rgba(35,33,30,0.2)]";
                            motionClass = "animate-tile-reveal";
                        } else if (hasLetter) {
                            tileStyle =
                                "border-ink/80 bg-white text-ink shadow-[0_2px_0_rgba(35,33,30,0.12)]";
                            motionClass = "animate-tile-pop";
                        }

                        return (
                            <div
                                key={columnIndex}
                                className={`flex aspect-square w-[clamp(42px,13vw,56px)] select-none items-center justify-center rounded-lg border-[1.5px] font-mono text-xl font-bold tracking-wide transition-colors duration-150 sm:text-2xl ${tileStyle} ${motionClass}`}
                            >
                                {letter}
                            </div>
                        );
                    })}
                </div>
            ))}
        </div>
    );
}
