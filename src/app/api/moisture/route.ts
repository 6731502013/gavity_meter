import { NextResponse } from 'next/server';

export async function GET() {
    const esp32Ip = process.env.ESP32_IP_ADDRESS;

    if (!esp32Ip) {
        // Fallback for demo if IP is not set: return a random value or simulation
        // But better to return error so user knows to config
        return NextResponse.json(
            { error: 'ESP32_IP_ADDRESS is not defined' },
            { status: 500 }
        );
    }

    try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 2000); // 2 second timeout

        const response = await fetch(`http://${esp32Ip}/moisture`, {
            signal: controller.signal,
            cache: 'no-store' // Don't cache sensor data
        });

        clearTimeout(timeoutId);

        if (response.ok) {
            const data = await response.json();
            // Expecting ESP32 to return JSON: { "moisture": 45 }
            return NextResponse.json(data);
        } else {
            return NextResponse.json(
                { error: 'ESP32 returned error' },
                { status: 502 }
            );
        }
    } catch (error) {
        // If ESP32 is offline, maybe return null or error
        return NextResponse.json(
            { error: 'Failed to connect to ESP32', details: (error as Error).message },
            { status: 504 }
        );
    }
}
