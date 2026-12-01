import { useEffect, useState } from 'react';
import { Stack } from '@mui/material';
import SeriesViewer from '../components/SeriesViewer';
import type { DICOMSerie } from '../DICOM_types';

const API_URL = "http://localhost:8000";

function App() {

    
    const [series, setSeries] = useState<DICOMSerie[]>([]); 
    const [loading, setLoading] = useState(false); 
    const [uploadError, setUploadError] = useState<string | null>(null);

    async function fetch_series() {
        const series_data = await fetch(`${API_URL}/api/dicom/series`); 
        const data = await series_data.json(); 

        setSeries(data); 
    }

    useEffect(() => {
        fetch_series(); 
    }, [])

    async function uploadFiles(files: File[]) {
        if (files.length === 0) return;
        setLoading(true); 
        setUploadError(null);

        let uploaded = 0; 

        try {
            for (const file of files) {
                const formData = new FormData(); 
                formData.append("file", file); 
                
                const isZip = file.name.toLowerCase().endsWith('.zip');
                const response = await fetch(`${API_URL}/api/dicom/${isZip ? 'upload-archive' : 'upload'}`, {
                    method: "POST", 
                    body: formData, 
                });
                if (!response.ok) {
                    const detail = await response.json().catch(() => null);
                    throw new Error(detail?.detail ?? `Could not upload ${file.name}.`);
                }

                uploaded += 1; 
                console.log(`uploaded ${uploaded} of ${files.length}`); 
            }
        } catch (error) {
            setUploadError(error instanceof Error ? error.message : 'Upload failed.');
        } finally {
            setLoading(false); 
            fetch_series()
        }
    }

    return (
        <main>
            <Stack>
                <h2>Upload DICOM files</h2>

                <input 
                    type='file'
                    multiple
                    accept='.dcm,.dicom,application/dicom,.zip,application/zip'
                    disabled={loading}
                    onChange={(event) => {
                        uploadFiles(Array.from(event.target.files ?? []))
                        event.target.value = '';
                    }}
                />
                {loading && <p>Uploading DICOM files…</p>}
                {uploadError && <p role="alert">{uploadError}</p>}
            </Stack>

            <Stack>
                <h2>Stored DICOM images</h2>
                <SeriesViewer series={series}/>
            </Stack>
        </main>
    )
}

export default App
