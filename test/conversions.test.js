const test = require('node:test');
const assert = require('node:assert/strict');
const { convert, UNITS } = require('../app/controllers/index.server.controller');

const { CELSIUS: C, FAHRENHEIT: F, KELVIN: K, RANKINE: R } = UNITS;

// Water boils at 100 °C = 212 °F = 373.15 K = 671.67 °R; check every pair against those.
const boiling = { [C]: 100, [F]: 212, [K]: 373.15, [R]: 671.67 };
const freezing = { [C]: 0, [F]: 32, [K]: 273.15, [R]: 491.67 };

for (const [name, point] of [['boiling', boiling], ['freezing', freezing]]) {
    for (const from of [C, F, K, R]) {
        for (const to of [C, F, K, R]) {
            if (from === to) continue;
            test(`${name} point: ${from} -> ${to}`, () => {
                const { result } = convert(point[from], from, to);
                assert.ok(Math.abs(result - point[to]) < 1e-9, `expected ${point[to]}, got ${result}`);
            });
        }
    }
}

test('answer text uses K without a degree sign', () => {
    assert.equal(convert(20, C, K).answer, '20.00°C = 293.15K');
    assert.equal(convert(68, F, C).answer, '68.00°F = 20.00°C');
});

test('negative numbers and decimals', () => {
    assert.ok(Math.abs(convert(-40, C, F).result - -40) < 1e-9);
    assert.ok(Math.abs(convert(98.6, F, C).result - 37) < 1e-9);
});
