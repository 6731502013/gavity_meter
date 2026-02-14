"use client";

import React, { useEffect, useState } from 'react';
import { Box, Button, Typography, Paper } from '@mui/material';
import WaterDropIcon from '@mui/icons-material/WaterDrop';

interface GravityMeterProps {
    moistureLevel: number; // 0 to 100
    onWater: () => void;
}

const GravityMeter: React.FC<GravityMeterProps> = ({ moistureLevel, onWater }) => {
    // Determine color based on moisture level
    const getColor = () => {
        if (moistureLevel > 60) return '#2196f3'; // Blue (Wet)
        if (moistureLevel > 30) return '#ff9800'; // Orange (Drying)
        return '#f44336'; // Red (Dry)
    };

    return (
        <Paper
            elevation={3}
            sx={{
                p: 3,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                background: 'rgba(255, 255, 255, 0.9)',
                backdropFilter: 'blur(10px)',
                borderRadius: 4,
                width: '300px',
                margin: 'auto',
            }}
        >
            <Typography variant="h5" gutterBottom sx={{ fontWeight: 'bold', color: '#333' }}>
                Gravity Meter
            </Typography>

            <Box sx={{ position: 'relative', height: '300px', width: '100%', border: '2px dashed #ccc', borderRadius: 2, mb: 2, overflow: 'hidden', bgcolor: '#f5f5f5' }}>
                {/* Falling Icon */}
                <Box
                    sx={{
                        position: 'absolute',
                        left: '50%',
                        transform: 'translateX(-50%)',
                        bottom: `${moistureLevel}%`, // Position based on moisture level
                        transition: 'bottom 1s cubic-bezier(0.4, 0, 0.2, 1)', // Smooth falling animation
                    }}
                >
                    <WaterDropIcon sx={{ fontSize: 60, color: getColor(), filter: 'drop-shadow(0px 4px 6px rgba(0,0,0,0.2))' }} />
                </Box>

                {/* Soil Level Indicator (Optional visual cue) */}
                <Box
                    sx={{
                        position: 'absolute',
                        bottom: 0,
                        width: '100%',
                        height: '10px',
                        bgcolor: '#795548'
                    }}
                />
            </Box>

            <Typography variant="body1" sx={{ mb: 2, fontWeight: 'medium' }}>
                Soil Moisture: <strong>{moistureLevel.toFixed(1)}%</strong>
            </Typography>

            <Button
                variant="contained"
                color="primary"
                onClick={onWater}
                startIcon={<WaterDropIcon />}
                sx={{
                    borderRadius: 20,
                    textTransform: 'none',
                    fontSize: '1.1rem',
                    px: 4,
                    boxShadow: '0 4px 14px 0 rgba(0,118,255,0.39)',
                }}
            >
                Restore Gravity (Water)
            </Button>
        </Paper>
    );
};

export default GravityMeter;
