'use client';

import React, { useState, useEffect } from 'react';
import { Box, TextField, Button, Paper, Typography, List, ListItem, ListItemText, Chip } from '@mui/material';
import { Send, Delete } from '@mui/icons-material';
import mqtt from 'mqtt';

export default function InputSection() {
  const [inputValue, setInputValue] = useState('');
  const [client, setClient] = useState<mqtt.MqttClient | null>(null);
  const [connectStatus, setConnectStatus] = useState('Connect');
  const [messages, setMessages] = useState<{ topic: string; payload: string }[]>([]);

  useEffect(() => {
    const protocol = process.env.NEXT_PUBLIC_HIVEMQ_PROTOCOL || 'wss';
    const host = process.env.NEXT_PUBLIC_HIVEMQ_HOST || 'broker.hivemq.com';
    const port = process.env.NEXT_PUBLIC_HIVEMQ_PORT || '8884';
    const username = process.env.NEXT_PUBLIC_HIVEMQ_USERNAME;
    const password = process.env.NEXT_PUBLIC_HIVEMQ_PASSWORD;
    const topic = process.env.NEXT_PUBLIC_HIVEMQ_TOPIC || 'test/topic';

    const connectUrl = `${protocol}://${host}:${port}/mqtt`;

    const options: mqtt.IClientOptions = {
      clientId: `nextjs_${Math.random().toString(16).substr(2, 8)}`,
      clean: true,
      reconnectPeriod: 1000,
      connectTimeout: 30 * 1000,
      username: username,
      password: password,
    };

    console.log('Connecting to MQTT broker...', connectUrl);
    setConnectStatus('Connecting');

    // @ts-ignore - mqtt typings might be slightly off for browser usage in some versions
    const mqttClient = mqtt.connect(connectUrl, options);

    mqttClient.on('connect', () => {
      console.log('Connected to MQTT broker');
      setConnectStatus('Connected');
      mqttClient.subscribe(topic, (err) => {
        if (err) {
          console.error('Subscription error:', err);
        } else {
          console.log(`Subscribed to topic: ${topic}`);
        }
      });
    });

    mqttClient.on('error', (err) => {
      console.error('Connection error: ', err);
      setConnectStatus('Error');
      mqttClient.end();
    });

    mqttClient.on('message', (topic, message) => {
      const payload = { topic, payload: message.toString() };
      setMessages((prevMessages) => [...prevMessages, payload]);
      console.log('Received message:', payload);
    });

    setClient(mqttClient);

    return () => {
      if (mqttClient) {
        mqttClient.end();
      }
    };
  }, []);

  const handleClear = () => {
    setInputValue('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim()) {
      if (client && client.connected) {
        const topic = process.env.NEXT_PUBLIC_HIVEMQ_TOPIC || 'test/topic';
        client.publish(topic, inputValue, (err) => {
          if (err) {
            console.error('Publish error:', err);
            alert('Failed to send message');
          } else {
            console.log('Message published');
          }
        });
      } else {
        alert('MQTT Client not connected');
      }
      setInputValue('');
    }
  };

  return (
    <Paper elevation={0} sx={{ p: 4, borderRadius: 4, border: '1px solid', borderColor: 'divider', background: 'white' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h6" sx={{ color: 'text.primary', fontWeight: 600 }}>
          MQTT Chat
        </Typography>
        <Chip
          label={connectStatus}
          color={connectStatus === 'Connected' ? 'success' : connectStatus === 'Error' ? 'error' : 'warning'}
          size="small"
        />
      </Box>

      <Box component="form" noValidate autoComplete="off" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        <TextField
          label="Your Message"
          variant="outlined"
          fullWidth
          placeholder="Type something..."
          value={inputValue}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setInputValue(e.target.value)}
        />
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button type="submit" variant="contained" size="large" endIcon={<Send />} disableElevation disabled={connectStatus !== 'Connected'}>
            Send
          </Button>
          <Button variant="outlined" size="large" startIcon={<Delete />} color="error" onClick={handleClear}>
            Clear
          </Button>
        </Box>
      </Box>

      {messages.length > 0 && (
        <Box sx={{ mt: 4 }}>
          <Typography variant="subtitle2" sx={{ mb: 1, color: 'text.secondary' }}>
            Received Messages:
          </Typography>
          <Paper variant="outlined" sx={{ maxHeight: 200, overflow: 'auto', bgcolor: 'grey.50' }}>
            <List dense>
              {messages.map((msg, index) => (
                <ListItem key={index} divider={index !== messages.length - 1}>
                  <ListItemText
                    primary={msg.payload}
                    secondary={msg.topic}
                    primaryTypographyProps={{ variant: 'body2', fontWeight: 500 }}
                  />
                </ListItem>
              ))}
            </List>
          </Paper>
        </Box>
      )}
    </Paper>
  );
}
