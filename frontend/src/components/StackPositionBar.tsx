import { useEffect, useMemo, useState } from "react";
import { Enums, type Types } from "@cornerstonejs/core";
import { Stack } from "@mui/material";

type Props = {
    viewport: Types.IStackViewport;
    selectedSliceIndices: number[];
    selectedStructureColor: string | null;
};

type SliceRange = { start: number; end: number };

function makeRanges(indices: number[]): SliceRange[] {
    const sorted = [...new Set(indices)].sort((a, b) => a - b);
    const ranges: SliceRange[] = [];

    for (const index of sorted) {
        const previous = ranges[ranges.length - 1];
        if (previous && index === previous.end + 1) {
            previous.end = index;
        } else {
            ranges.push({ start: index, end: index });
        }
    }

    return ranges;
}

export default function StackPositionBar({viewport, selectedSliceIndices, selectedStructureColor}: Props) {
    const [currentIndex, setCurrentIndex] = useState(viewport.getCurrentImageIdIndex());
    const sliceCount = viewport.getImageIds().length;
    const ranges = useMemo(
        () => makeRanges(selectedSliceIndices.map((index) => sliceCount - 1 - index)),
        [selectedSliceIndices, sliceCount],
    );

    useEffect(() => {
        function updateCurrentSlice() {
            setCurrentIndex(viewport.getCurrentImageIdIndex());
        }

        viewport.element.addEventListener(Enums.Events.STACK_NEW_IMAGE, updateCurrentSlice);
        updateCurrentSlice();
        return () => viewport.element.removeEventListener(Enums.Events.STACK_NEW_IMAGE, updateCurrentSlice);
    }, [viewport]);

    const dotPosition = sliceCount > 1
        ? ((sliceCount - 1 - currentIndex) / (sliceCount - 1)) * 100
        : 0;

    return (
        <Stack spacing={0.5} sx={{ height: 512, width: 42, flexShrink: 0, alignItems: "center" }}>
            <div
                role="img"
                aria-label={`Slice ${currentIndex + 1} of ${sliceCount}${ranges.length ? "; colored sections show the selected structure" : ""}`}
                title={`Slice ${currentIndex + 1} of ${sliceCount}`}
                style={{
                    position: "relative",
                    width: 14,
                    flex: 1,
                    minHeight: 0,
                    background: "#050505",
                    border: "1px solid #777",
                    borderRadius: 3,
                }}
            >
                {ranges.map(({start, end}) => (
                    <div
                        key={`${start}-${end}`}
                        aria-hidden="true"
                        style={{
                            position: "absolute",
                            left: 0,
                            right: 0,
                            top: `${(start / sliceCount) * 100}%`,
                            height: `${((end - start + 1) / sliceCount) * 100}%`,
                            background: selectedStructureColor ?? "#f6a623",
                        }}
                    />
                ))}
                <div
                    aria-hidden="true"
                    style={{
                        position: "absolute",
                        left: "50%",
                        top: `${dotPosition}%`,
                        width: 14,
                        height: 14,
                        boxSizing: "border-box",
                        borderRadius: "50%",
                        border: "2px solid #111",
                        background: "#fff",
                        transform: "translate(-50%, -50%)",
                        zIndex: 1,
                    }}
                />
            </div>
        </Stack>
    );
}
