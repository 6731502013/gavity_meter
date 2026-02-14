import { NextResponse } from 'next/server';

export async function POST() {
    const esp32Ip = process.env.ESP32_IP_ADDRESS;

    if (!esp32Ip) {
        return NextResponse.json(
            { error: 'ESP32_IP_ADDRESS is not defined in environment variables' },
            { status: 500 }
        );
    }

    try {
        // Timeout logic to avoid hanging if ESP32 is offline
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 3000); // 3 second timeout

        // Assuming ESP32 has a simple webserver listening on /water
        // Using GET here as it's common for simple ESP32 web servers
        const response = await fetch(`http://${esp32Ip}/water`, {
            method: 'GET',
            signal: controller.signal,
        });

        clearTimeout(timeoutId);

        if (response.ok) {
            return NextResponse.json({ success: true, message: 'Watering signal sent' });
        } else {
            return NextResponse.json(
                { error: `ESP32 returned error: ${response.statusText}` },
                { status: 502 }
            );
        }
    } catch (error) {
        return NextResponse.json(
            { error: 'Failed to ensure connection to ESP32', details: (error as Error).message },
            { status: 504 }
        );
    }
}
