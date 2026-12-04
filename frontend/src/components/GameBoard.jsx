export default function GameBoard({ board, colors }) {
    return (
        <div className="flex w-full max-w-[350px] flex-col gap-2 px-2 sm:max-w-none sm:px-0">

            {board.map((row, rowIndex) => (

                <div
                    key={rowIndex}
                    className="flex justify-center gap-1.5 sm:gap-2"
                >

                    {row.map((letter, columnIndex) => (

                        <div
                            key={columnIndex}
                            className={`
                                flex
                                aspect-square
                                w-[clamp(48px,16vw,64px)]
                                items-center
                                justify-center
                                rounded-lg
                                border-2
                                text-xl
                                font-bold
                                transition-all
                                duration-200
                                sm:text-2xl
                                ${
                                    colors[rowIndex][columnIndex] === "green"
                                        ? "border-green-500 bg-green-500 text-white"
                                        : colors[rowIndex][columnIndex] === "yellow"
                                        ? "border-yellow-500 bg-yellow-500 text-white"
                                        : colors[rowIndex][columnIndex] === "gray"
                                        ? "border-gray-500 bg-gray-500 text-white"
                                        : "border-gray-300 bg-white"
                                }
                            `}
                        >
                            {letter}
                        </div>

                    ))}

                </div>

            ))}

        </div>
    );
}