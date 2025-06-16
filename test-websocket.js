import WebSocket from 'ws';

// Test WebSocket connection to analytics endpoint
const wsUrl = 'ws://localhost:5000/analytics-ws';
console.log('Connecting to WebSocket server at:', wsUrl);

const ws = new WebSocket(wsUrl);

ws.on('open', function open() {
  console.log('✓ WebSocket connection established');
  
  // First authenticate
  const authRequest = {
    type: 'authenticate',
    userId: '9023199'
  };
  
  ws.send(JSON.stringify(authRequest));
  console.log('✓ Sent authentication request:', authRequest);
  
  // Then subscribe to platform owner analytics
  setTimeout(() => {
    const subscribeRequest = {
      type: 'subscribe',
      dashboard: 'platform-owner',
      userId: '9023199'
    };
    
    ws.send(JSON.stringify(subscribeRequest));
    console.log('✓ Sent subscription request:', subscribeRequest);
  }, 1000);
});

ws.on('message', function message(data) {
  try {
    const parsed = JSON.parse(data);
    console.log('✓ Received message:', {
      type: parsed.type,
      timestamp: parsed.timestamp,
      dataKeys: Object.keys(parsed.data || {}),
      hasData: !!parsed.data
    });
    
    if (parsed.type === 'analytics_update' && parsed.data) {
      console.log('✓ Analytics data received:', {
        platform: !!parsed.data.platform,
        platformMetrics: parsed.data.platform ? Object.keys(parsed.data.platform) : [],
        hasActiveUsers: parsed.data.platform?.activeUsers !== undefined,
        hasRevenue: parsed.data.platform?.realtimeRevenue !== undefined
      });
    }
  } catch (error) {
    console.log('Raw message:', data.toString());
  }
});

ws.on('error', function error(err) {
  console.error('✗ WebSocket error:', err.message);
});

ws.on('close', function close(code, reason) {
  console.log('✗ WebSocket connection closed:', code, reason.toString());
});

// Keep connection alive for 15 seconds to test multiple updates
setTimeout(() => {
  console.log('Closing test connection...');
  ws.close();
  process.exit(0);
}, 15000);