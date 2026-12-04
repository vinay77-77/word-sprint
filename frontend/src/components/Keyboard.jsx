const rows = [
    ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
    ["A", "S", "D", "F", "G", "H", "J", "K", "L"],
    ["Z", "X", "C", "V", "B", "N", "M"],
];

export default function Keyboard({ onKeyPress, keyboardColors }) {
    return (
        <div className="flex w-full max-w-[340px] flex-col gap-1.5 px-1 sm:gap-2">

            {rows.map((row, rowIndex) => (
                <div
                    key={rowIndex}
                    className={`flex justify-center gap-1 sm:gap-1.5 ${
                        rowIndex === 1
                            ? "px-3"
                            : rowIndex === 2
                            ? "px-7"
                            : ""
                    }`}
                >
                    {row.map((letter) => {
                        const color = keyboardColors[letter];

                        return (
                            <button
                                key={letter}
                                type="button"
                                onClick={() => onKeyPress(letter)}
                                className={`
                                    h-9 min-w-0 flex-1 rounded-md
                                    px-0.5 text-xs font-bold
                                    transition active:scale-95
                                    sm:h-11 sm:text-sm
                                    ${
                                        color === "green"
                                            ? "bg-green-500 text-white"
                                            : color === "yellow"
                                            ? "bg-yellow-500 text-white"
                                            : color === "gray"
                                            ? "bg-gray-500 text-white"
                                            : "bg-gray-200 text-gray-800 hover:bg-gray-300"
                                    }
                                `}
                            >
                                {letter}
                            </button>
                        );
                    })}
                </div>
            ))}

            <div className="mt-1 flex justify-center gap-2">
                <button
                    type="button"
                    onClick={() => onKeyPress("BACKSPACE")}
                    className="h-9 flex-1 rounded-md bg-gray-200 px-2 text-xs font-bold text-gray-800 transition hover:bg-gray-300 active:scale-95 sm:h-11 sm:text-sm"
                >
                    ← Backspace
                </button>

                <button
                    type="button"
                    onClick={() => onKeyPress("ENTER")}
                    className="h-9 flex-1 rounded-md bg-blue-600 px-2 text-xs font-bold text-white transition hover:bg-blue-700 active:scale-95 sm:h-11 sm:text-sm"
                >
                    Enter
                </button>
            </div>
        </div>
    );
}