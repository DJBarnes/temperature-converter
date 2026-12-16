process.env.NODE_ENV = 'test';

const test = require('node:test');
const assert = require('node:assert/strict');
const createApp = require('../config/express');

// Start the app on a free port for these tests.
let server, base;
test.before(async () => {
    server = createApp().listen(0);
    await new Promise((resolve) => server.once('listening', resolve));
    base = `http://127.0.0.1:${server.address().port}`;
});
test.after(() => server.close());

// Submit the form, then follow the redirect with the session cookie, like a browser.
async function submit(fields) {
    const post = await fetch(base + '/', {
        method: 'POST',
        body: new URLSearchParams(fields),
        redirect: 'manual',
    });
    assert.equal(post.status, 302);
    assert.equal(post.headers.get('location'), '/');
    const cookie = post.headers.get('set-cookie').split(';')[0];
    const page = await fetch(base + '/', { headers: { cookie } });
    return { html: await page.text(), cookie };
}

test('GET / shows the empty form', async () => {
    const res = await fetch(base + '/');
    assert.equal(res.status, 200);
    const html = await res.text();
    assert.match(html, /<h1[^>]*>Temperature Converter<\/h1>/);
    assert.doesNotMatch(html, /id="answer"/);
    assert.doesNotMatch(html, /alert-danger/);
});

test('a conversion shows the answer and formula, then clears on refresh', async () => {
    const { html, cookie } = await submit({ convertTemperature: '20', fromRadios: '1', toRadios: '3' });
    assert.match(html, /20\.00°C = 293\.15K/);
    assert.match(html, /\[K\] = \[°C\] \+ 273\.15/);
    assert.match(html, /id="from-celsius" value="1"\s+checked/);
    const again = await (await fetch(base + '/', { headers: { cookie } })).text();
    assert.doesNotMatch(again, /id="answer"/);
});

test('missing fields are reported', async () => {
    const { html } = await submit({});
    assert.match(html, /You must enter an amount to convert\./);
    assert.match(html, /You must choose a &#39;From&#39; unit\./);
    assert.match(html, /You must choose a &#39;To&#39; unit\./);
});

test('text that is not a number is rejected and shown back, escaped', async () => {
    const { html } = await submit({ convertTemperature: '<b>hot</b>', fromRadios: '1', toRadios: '2' });
    assert.match(html, /must be a number/);
    assert.match(html, /value="&lt;b&gt;hot&lt;\/b&gt;"/);
    assert.doesNotMatch(html, /<b>hot<\/b>/);
});

test('the same unit twice is rejected', async () => {
    const { html } = await submit({ convertTemperature: '5', fromRadios: '2', toRadios: '2' });
    assert.match(html, /two different units/);
});

test('made-up unit values are rejected, not crashed on', async () => {
    const { html } = await submit({ convertTemperature: '5', fromRadios: 'constructor', toRadios: '__proto__' });
    assert.match(html, /You must choose a &#39;From&#39; unit\./);
});

test('health check', async () => {
    const res = await fetch(base + '/healthz');
    assert.equal(await res.text(), 'ok');
});
