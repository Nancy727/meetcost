const fs = require('fs');
const os = require('os');
const path = require('path');
const express = require('express');
const request = require('supertest');
const { serveClient } = require('../middleware/serveClient');
const { notFound, errorHandler } = require('../middleware/errorHandler');

let directory;

function createApp(clientDirectory) {
  const app = express();
  serveClient(app, clientDirectory);
  app.use(notFound);
  app.use(errorHandler);
  return app;
}

beforeAll(() => {
  directory = fs.mkdtempSync(path.join(os.tmpdir(), 'meetcost-client-'));
  fs.writeFileSync(path.join(directory, 'index.html'), '<title>MeetCost</title>');
  fs.writeFileSync(path.join(directory, 'app.js'), 'console.log(1);');
});

afterAll(() => {
  fs.rmSync(directory, { recursive: true });
});

describe('serveClient', () => {
  test.each(['/', '/new', '/live/0123456789abcdef01234567'])('sends the website for %s', async (url) => {
    const res = await request(createApp(directory)).get(url);
    expect(res.status).toBe(200);
    expect(res.text).toContain('MeetCost');
  });

  test('sends the built files', async () => {
    const res = await request(createApp(directory)).get('/app.js');
    expect(res.status).toBe(200);
    expect(res.text).toBe('console.log(1);');
  });

  test.each(['/api/wrong', '/missing.js'])('gives a JSON 404 for %s', async (url) => {
    const res = await request(createApp(directory)).get(url);
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });

  test('does nothing before the website is built', async () => {
    const res = await request(createApp(path.join(directory, 'none'))).get('/');
    expect(res.status).toBe(404);
  });
});
