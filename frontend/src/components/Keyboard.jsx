const rows = [
    ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
    ["A", "S", "D", "F", "G", "H", "J", "K", "L"],
    ["Z", "X", "C", "V", "B", "N", "M"],
];

export default function Keyboard({ onKeyPress, keyboardColors }) {
    return (
        <div className="flex w-full max-w-[380px] flex-col gap-1.5 sm:max-w-[420px] sm:gap-2">
            {rows.map((row, rowIndex) => (
                <div
                    key={rowIndex}
                    className={`flex justify-center gap-1 sm:gap-1.5 ${
                        rowIndex === 1
                            ? "px-3.5 sm:px-5"
                            : rowIndex === 2
                            ? "px-7 sm:px-10"
                            : ""
                    }`}
                >
                    {row.map((letter) => {
                        const color = keyboardColors[letter];

                        let keyStyle =
                            "border-ink/30 border-b-ink/45 bg-ivory text-ink hover:bg-line/70";

                        if (color === "green") {
                            keyStyle =
                                "border-forest-edge bg-forest text-ivory hover:bg-forest-hover";
                        } else if (color === "yellow") {
                            keyStyle =
                                "border-[#a67820] bg-mustard text-ink hover:brightness-95";
                        } else if (color === "gray") {
                            keyStyle =
                                "border-[#433f39] bg-muted text-ivory/90";
                        }

                        return (
                            <button
                                key={letter}
                                type="button"
                                onClick={(e) => {
                                    e.currentTarget.blur();
                                    onKeyPress(letter);
                                }}
                                className={`h-9 min-w-0 flex-1 cursor-pointer select-none rounded-md border border-b-[3px] px-0.5 font-mono text-xs font-bold transition active:translate-y-[1px] active:border-b sm:h-11 sm:text-sm ${keyStyle}`}
                            >
                                {letter}
                            </button>
                        );
                    })}
                </div>
            ))}

            <div className="mt-0.5 flex justify-center gap-2">
                <button
                    type="button"
                    onClick={(e) => {
                        e.currentTarget.blur();
                        onKeyPress("BACKSPACE");
                    }}
                    className="h-9 flex-1 cursor-pointer select-none rounded-md border border-ink/30 border-b-[3px] border-b-ink/45 bg-paper px-3 font-mono text-xs font-bold uppercase tracking-wider text-ink transition hover:bg-line/70 active:translate-y-[1px] active:border-b sm:h-11 sm:text-sm"
                >
                    ← Backspace
                </button>

                <button
                    type="button"
                    onClick={(e) => {
                        e.currentTarget.blur();
                        onKeyPress("ENTER");
                    }}
                    className="h-9 flex-1 cursor-pointer select-none rounded-md border border-forest-edge border-b-[3px] bg-forest px-3 font-mono text-xs font-bold uppercase tracking-wider text-ivory transition hover:bg-forest-hover active:translate-y-[1px] active:border-b sm:h-11 sm:text-sm"
                >
                    Enter ↵
                </button>
            </div>
        </div>
    );
}
