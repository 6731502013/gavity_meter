"use client";

import React, { useState, useEffect } from 'react';
import { Box, Container, CssBaseline, ThemeProvider, createTheme, Switch, FormControlLabel, Stack, Typography } from '@mui/material';
import GravityMeter from '../../components/GravityMeter';

// Create a custom theme for a premium look
const darkTheme = createTheme({
    palette: {
        mode: 'dark',
        background: {
            default: '#121212',
            paper: '#1e1e1e',
        },
        primary: {
            main: '#2196f3',
        },
    },
    typography: {
        fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    },
});

export default function DashboardPage() {
    const [isDemoMode, setIsDemoMode] = useState(false);
    const [moisture, setMoisture] = useState(100);

    useEffect(() => {
        let timer: NodeJS.Timeout;

        if (isDemoMode) {
            // Simulation Mode: Dry out slowly
            timer = setInterval(() => {
                setMoisture((prev) => {
                    const newLevel = prev - 1; // Dry out by 1% every tick
                    return newLevel > 0 ? newLevel : 0;
                });
            }, 100);
        } else {
            // Real-time Mode: Poll API
            const fetchMoisture = async () => {
                try {
                    const res = await fetch('/api/moisture');
                    if (res.ok) {
                        const data = await res.json();
                        if (data.moisture !== undefined) {
                            setMoisture(data.moisture);
                        }
                    }
                } catch (error) {
                    console.error("Failed to fetch moisture data", error);
                }
            };

            fetchMoisture();
            timer = setInterval(fetchMoisture, 2000);
        }

        return () => clearInterval(timer);
    }, [isDemoMode]);

    const handleWater = async () => {
        console.log("Watering... Triggering ESP32 Pump/LED");
        setMoisture(100); // Instantly restore gravity (Optimistic UI)

        // Always trigger ESP32 even in demo mode, to make it fun
        try {
            await fetch('/api/water', {
                method: 'POST',
            });
        } catch (error) {
            console.error("Failed to call ESP32 API", error);
        }
    };

    return (
        <ThemeProvider theme={darkTheme}>
            <CssBaseline />
            <Box
                sx={{
                    minHeight: '100vh',
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    background: 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)', // Premium gradient background
                    p: 2,
                }}
            >
                <Container maxWidth="sm">
                    <Stack direction="row" justifyContent="flex-end" sx={{ mb: 2 }}>
                        <FormControlLabel
                            control={
                                <Switch
                                    checked={isDemoMode}
                                    onChange={(e) => setIsDemoMode(e.target.checked)}
                                    color="secondary"
                                />
                            }
                            label={<Typography sx={{ color: 'white' }}>Demo Simulation</Typography>}
                        />
                    </Stack>
                    <GravityMeter moistureLevel={moisture} onWater={handleWater} />
                </Container>
            </Box>
        </ThemeProvider>
    );
}
