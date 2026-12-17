import { useParams } from "react-router";
import InstancesViewer from "../components/InstancesViewer";
import { Alert, Button, Stack } from "@mui/material";
import CornerStoneViewer from "../components/CornerStoneViewer";
import { type Types } from "@cornerstonejs/core";
import { useEffect, useState } from "react";
import type { StackResponse } from "../DICOM_types";
import SegmentationUpload from "../components/SegmentationUpload";
import StackPositionBar from "../components/StackPositionBar";

const API_URL = "http://localhost:8000";

export default function StackView() {

    const { seriesId } = useParams(); 

    const [viewport, setViewport] = useState<Types.IStackViewport | null>(null); 
    const [instanceIds, setInstanceIds] = useState<string[]>([]); 
    const [segmenting, setSegmenting] = useState(false);
    const [segmentError, setSegmentError] = useState("");
    const [generatedMask, setGeneratedMask] = useState<File | null>(null);
    const [selectedSliceIndices, setSelectedSliceIndices] = useState<number[]>([]);
    const [selectedStructureColor, setSelectedStructureColor] = useState<string | null>(null);

    useEffect(() => {
        let cancelled = false;

       async function loadSeries() {
            try {
                if (!seriesId) return; 
                setSegmentError("");
                setGeneratedMask(null);
                setSelectedSliceIndices([]);
                setSelectedStructureColor(null);
                setInstanceIds([]);
                const response = await fetch(`${API_URL}/api/dicom/series/${encodeURIComponent(seriesId)}/stack`); 
                if (!response.ok) throw new Error("Could not load this DICOM series.");
                const data: StackResponse = await response.json(); 
                if (cancelled) return;
                setInstanceIds(data.instanceIds); 

                const segmentationResponse = await fetch(
                    `${API_URL}/api/dicom/series/${encodeURIComponent(seriesId)}/segmentation`,
                );
                if (segmentationResponse.status === 404) return;
                if (!segmentationResponse.ok) {
                    throw new Error("Could not load the saved segmentation.");
                }
                const mask = new File(
                    [await segmentationResponse.blob()],
                    `series-${seriesId}-segmentation.dcm`,
                    { type: "application/dicom" },
                );
                if (!cancelled) setGeneratedMask(mask);
            } catch (error) {
                if (!cancelled) {
                    setSegmentError(error instanceof Error ? error.message : String(error));
                }
            }
        }

        void loadSeries(); 
        return () => { cancelled = true; };
    }, [seriesId]);

    async function runSegmentation() {
        if (!seriesId) return;
        setSegmenting(true);
        setSegmentError("");
        setGeneratedMask(null);
        try {
            const response = await fetch(
                `${API_URL}/api/dicom/series/${encodeURIComponent(seriesId)}/segment`,
                { method: "POST" },
            );
            if (!response.ok) {
                const detail = await response.json().catch(() => null);
                throw new Error(detail?.detail ?? "Segmentation failed.");
            }
            const mask = new File(
                [await response.blob()],
                `series-${seriesId}-segmentation.dcm`,
                { type: "application/dicom" },
            );
            setGeneratedMask(mask);
        } catch (error) {
            setSegmentError(error instanceof Error ? error.message : String(error));
        } finally {
            setSegmenting(false);
        }
    }

    return (
        <div style={{margin: '15px'}}>
            <h2>Dicom series (id: {seriesId})</h2>
            <Button
                variant="contained"
                disabled={!viewport || segmenting}
                onClick={() => void runSegmentation()}
            >
                {segmenting ? "Segmenting…" : "Segment"}
            </Button>
            {segmenting && <p role="status">Running TotalSegmentator. This can take several minutes.</p>}
            {segmentError && <Alert severity="error">{segmentError}</Alert>}
            {seriesId && 
                <Stack direction="row" spacing={2}>
                    <InstancesViewer instanceIds={instanceIds}/>
                    <Stack direction="row" spacing={1} sx={{ alignItems: "flex-start" }}>
                        <CornerStoneViewer instanceIds={instanceIds} setViewport={setViewport}/>
                        {viewport && (
                            <StackPositionBar
                                viewport={viewport}
                                selectedSliceIndices={selectedSliceIndices}
                                selectedStructureColor={selectedStructureColor}
                            />
                        )}
                    </Stack>
                    {viewport && (
                        <SegmentationUpload
                            viewport={viewport}
                            generatedFile={generatedMask}
                            onStructureSelect={(sliceIndices, color) => {
                                setSelectedSliceIndices(sliceIndices);
                                setSelectedStructureColor(color);
                            }}
                        />
                    )}
                </Stack>
            }
        </div>
        
    ); 
}
