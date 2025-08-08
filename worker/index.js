// worker/index.js
const redis = require('redis');
const keys = require('./keys');   // adjust path if keys.js is inside worker/

const redisClient = redis.createClient({
  host: keys.redisHost,
  port: keys.redisPort,
  retry_strategy: () => 1000,
});
const sub = redisClient.duplicate();

sub.subscribe('insert');
sub.on('subscribe', () => console.log('🔔 Worker subscribed to "insert"'));
sub.on('message', (ch, index) => {
  const n   = parseInt(index, 10);
  const fib = (x) => (x < 2 ? x : fib(x - 1) + fib(x - 2));
  redisClient.hset('values', index, fib(n).toString());
  console.log(`✅ F(${n}) = ${fib(n)}`);
});

console.log('Worker listening...');